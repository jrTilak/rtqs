import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';
import { EnvService } from '@/modules/env/env.service.js';
import { QueueFactory } from '@/modules/queue/queue.factory.js';
import { MailService } from './mail.service.js';
import { MailQueueName } from './const.js';
import { mailJobSchema, type MailJobDto } from './dto/mail-job.dto.js';
import { mailEnvSchema } from './dto/env.dto.js';

const sendMail = vi.hoisted(() => vi.fn());
vi.mock('nodemailer', () => ({
  default: { createTransport: vi.fn(() => ({ sendMail })) },
}));

it('routes each message to the selected queue and lets its worker handle SMTP', async () => {
  const makeQueue = () => ({
    add: vi.fn(),
    process:
      vi.fn<
        (handler: (message: MailJobDto) => Promise<void>) => Promise<void>
      >(),
  });
  const regular = makeQueue();
  const high = makeQueue();
  const create = vi.fn((name: MailQueueName) =>
    name === MailQueueName.Regular ? regular : high,
  );
  const fixture = await Test.createTestingModule({
    providers: [
      MailService,
      {
        provide: EnvService,
        useValue: new EnvService(
          new ConfigService(
            mailEnvSchema.parse({
              SMTP_URL: 'smtp://mailpit:1025',
              MAIL_FROM_NAME: 'Quiz Team',
              MAIL_FROM: 'sender@example.test',
            }),
          ),
        ),
      },
      {
        provide: QueueFactory,
        useValue: { create },
      },
    ],
  }).compile();
  await fixture.init();
  try {
    expect(nodemailer.createTransport).toHaveBeenCalledWith(
      'smtp://mailpit:1025',
      {
        from: { name: 'Quiz Team', address: 'sender@example.test' },
      },
    );
    const mail = fixture.get(MailService);
    const message = {
      to: ['first@example.test', 'second@example.test'],
      subject: 'Invite',
      text: 'Join',
    };
    for (const [name, queue, interval] of [
      [MailQueueName.Regular, regular, 1],
      [MailQueueName.HighPriority, high, 0.5],
    ] as const) {
      expect(create).toHaveBeenCalledWith(name, mailJobSchema, {
        retryLimit: 0,
      });
      expect(queue.process).toHaveBeenCalledExactlyOnceWith(
        expect.any(Function),
        {
          pollingIntervalSeconds: interval,
        },
      );
      await expect(mail.send(message, { queue: name })).resolves.toBe(true);
      expect(queue.add).toHaveBeenCalledExactlyOnceWith(message, undefined);
    }
    expect(sendMail).not.toHaveBeenCalled();
    sendMail.mockResolvedValueOnce({ rejected: [] });
    await high.process.mock.calls[0][0](message);
    expect(sendMail).toHaveBeenCalledWith(message);
    sendMail.mockResolvedValueOnce({
      accepted: [message.to[0]],
      rejected: [message.to[1]],
    });
    await expect(regular.process.mock.calls[0][0](message)).rejects.toThrow(
      'SMTP rejected 1 recipient',
    );
    sendMail.mockRejectedValueOnce(new Error('SMTP failed'));
    await expect(regular.process.mock.calls[0][0](message)).rejects.toThrow(
      'SMTP failed',
    );
    regular.add.mockRejectedValueOnce(new Error('Queue unavailable'));
    await expect(
      mail.send(message, { queue: MailQueueName.Regular }),
    ).rejects.toThrow('Queue unavailable');
  } finally {
    await fixture.close();
  }
});
