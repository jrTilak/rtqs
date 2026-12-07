import { isDeepStrictEqual } from 'node:util';
import { Logger, type BeforeApplicationShutdown } from '@nestjs/common';
import { PgBoss, type Db, type QueueOptions, type WorkOptions } from 'pg-boss';
import type { z } from 'zod';

export type QueueHandle<S extends z.ZodObject> = Awaited<
  ReturnType<typeof QueueFactory.prototype.create<S>>
>;

export class QueueFactory implements BeforeApplicationShutdown {
  constructor(private readonly boss: PgBoss) {}

  /**
   * Opens a named PostgreSQL queue, creating it if necessary.
   *
   * @param name - Queue name shared by producers and workers.
   * @param schema - Zod object schema for JSON-serializable job payloads.
   * @param options - pg-boss settings applied when opening the queue and adding jobs,
   * such as retry limits and retention.
   * @returns A handle for adding jobs and registering workers.
   * @throws If pg-boss cannot create or access the queue.
   *
   * @example
   * ```ts
   * const queue = await factory.create('points', z.object({ x: z.number(), y: z.number() }));
   * const jobId = await queue.add({ x: 3, y: 4 });
   * ```
   */
  async create<S extends z.ZodObject>(
    name: string,
    schema: S,
    options?: QueueOptions,
  ) {
    await this.boss.createQueue(name, options);
    // createQueue preserves the settings of an existing queue.
    if (options && Object.keys(options).length > 0) {
      await this.boss.updateQueue(name, options);
    }
    const boss = this.boss;
    const logger = new Logger(`Queue:${name}`);
    return {
      /**
       * Validates the input and stores it in PostgreSQL for a worker to process.
       * @returns The persisted job ID.
       * @throws If validation fails or the job cannot be enqueued.
       */
      async add(payload: z.input<S>, db?: Db): Promise<string> {
        // A JSON conversion (e.g. NaN to null) must neither hide invalid input nor create an invalid job.
        const data: object = JSON.parse(JSON.stringify(payload));
        if (!isDeepStrictEqual(payload, data)) await schema.parseAsync(payload);
        await schema.parseAsync(data);
        const id = await boss.send(name, data, { ...options, db });
        if (!id) throw new Error(`Could not enqueue a job in ${name}.`);
        logger.debug(`Enqueued job ${id}`);
        return id;
      },
      /**
       * Registers a worker that receives one job per invocation.
       * @param handler - Receives the parsed payload. A rejected handler fails the
       * job and pg-boss applies the configured retry policy.
       * @param options - Polling interval for this worker, in seconds.
       * @returns A promise that resolves when the worker is registered.
       */
      async process(
        handler: (payload: z.output<S>) => Promise<void>,
        options?: Pick<WorkOptions, 'pollingIntervalSeconds'>,
      ): Promise<void> {
        await boss.work(
          name,
          { batchSize: 1, pollingIntervalSeconds: 1, ...options },
          async ([job]) => {
            try {
              await handler(await schema.parseAsync(job.data));
            } catch (error) {
              logger.error(`Job ${job.id} failed`);
              throw error;
            }
          },
        );
      },
    };
  }

  async beforeApplicationShutdown() {
    await this.boss.stop({ graceful: true });
  }
}
