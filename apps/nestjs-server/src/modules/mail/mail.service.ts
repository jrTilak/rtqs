import { Inject, Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import type { Db } from 'pg-boss';
import nodemailer from 'nodemailer';
import { EnvService } from '@/modules/env/env.service.js';
import {
  QueueFactory,
  type QueueHandle,
} from '@/modules/queue/queue.factory.js';
import { MailQueueName } from './const.js';
import { mailJobSchema, type MailJobDto } from './dto/mail-job.dto.js';
import type { TemplateValues } from './templates/template-values.js';

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private readonly transport;
  private readonly queues = new Map<
    MailQueueName,
    QueueHandle<typeof mailJobSchema>
  >();

  constructor(
    @Inject(EnvService) private readonly env: EnvService,
    @Inject(QueueFactory) private readonly factory: QueueFactory,
  ) {
    this.transport = nodemailer.createTransport(env.get('SMTP_URL'), {
      from: { name: env.get('MAIL_FROM_NAME'), address: env.get('MAIL_FROM') },
    });
  }

  async onModuleInit() {
    const intervals = {
      [MailQueueName.Regular]: this.env.get(
        'MAIL_REGULAR_QUEUE_INTERVAL_SECONDS',
      ),
      [MailQueueName.HighPriority]: this.env.get(
        'MAIL_HIGH_PRIORITY_QUEUE_INTERVAL_SECONDS',
      ),
    } satisfies Record<MailQueueName, number>;
    for (const name of Object.values(MailQueueName)) {
      const queue = await this.factory.create(name, mailJobSchema, {
        retryLimit: 0,
      });
      await queue.process(
        async (message) => {
          const { rejected } = await this.transport.sendMail(message);
          if (rejected.length) {
            throw Object.assign(
              new Error(`SMTP rejected ${rejected.length} recipient(s).`),
              {
                code: 'SMTP_PARTIAL_REJECTION',
              },
            );
          }
        },
        { pollingIntervalSeconds: intervals[name] },
      );
      this.queues.set(name, queue);
    }
    this.logger.log(
      `Mail workers ready: ${[...this.queues.keys()].join(', ')}`,
    );
  }

  /**
   * Enqueues a message for SMTP delivery by the selected queue's worker.
   * @returns True once PostgreSQL stores the job.
   * @throws If the queue is unavailable or the message cannot be enqueued.
   */
  async send(
    message: MailJobDto,
    options: { queue: MailQueueName; template?: keyof TemplateValues; db?: Db },
  ): Promise<true> {
    const queue = this.queues.get(options.queue);
    if (!queue) throw new Error('Mail queue is unavailable.');
    const jobId = await queue.add(message, options.db);
    if (options.template) {
      this.logger.debug({
        message: 'Queued template email',
        template: options.template,
        queue: options.queue,
        jobId,
      });
    }
    return true;
  }
}
