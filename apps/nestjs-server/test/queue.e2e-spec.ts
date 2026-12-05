import { randomUUID } from 'node:crypto';
import { Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PgBoss } from 'pg-boss';
import { z } from 'zod';
import { EnvModule } from '@/modules/env/env.module.js';
import { QueueModule } from '@/modules/queue/queue.module.js';
import { QueueFactory } from '@/modules/queue/queue.factory.js';

it.runIf(process.env.RUN_DB_TESTS === '1')(
  'a new worker processes a validated job after the producer shuts down',
  async () => {
    const name = 'test-' + randomUUID();
    const schema = z.strictObject({
      x: z.number().nullable(),
      y: z.string().transform((s) => s + '!'),
    });
    const boot = () =>
      Test.createTestingModule({ imports: [EnvModule, QueueModule] }).compile();
    const producer = await boot();
    try {
      const queue = await producer.get(QueueFactory).create(name, schema);
      await expect(queue.add({ x: NaN, y: 'invalid' })).rejects.toThrow();
      const dateQueue = await producer
        .get(QueueFactory)
        .create(name + '-date', z.object({ at: z.date() }));
      await expect(dateQueue.add({ at: new Date() })).rejects.toThrow();
      expect(await queue.add({ x: 10, y: 'saved' })).toEqual(
        expect.any(String),
      );
    } finally {
      await producer.close();
    }

    const consumer = await boot();
    try {
      const queue = await consumer.get(QueueFactory).create(name, schema);
      const handler = vi.fn().mockResolvedValue(undefined);
      await queue.process(handler);
      await vi.waitFor(
        () =>
          expect(handler).toHaveBeenCalledExactlyOnceWith({
            x: 10,
            y: 'saved!',
          }),
        { timeout: 10000 },
      );
    } finally {
      await consumer.close();
    }
  },
  30000,
);

it.runIf(process.env.RUN_DB_TESTS === '1')(
  'applies zero retries to new jobs on an existing queue and records a worker failure',
  async () => {
    const boss = new PgBoss(process.env.DATABASE_URL!);
    await boss.start();
    const factory = new QueueFactory(boss);
    const logError = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => {});
    try {
      const name = 'test-' + randomUUID();
      await boss.createQueue(name, { retryLimit: 2 });
      const queue = await factory.create(
        name,
        z.object({ subject: z.string() }),
        { retryLimit: 0 },
      );
      const id = await queue.add({ subject: 'Queued mail' });
      const handler = vi.fn().mockRejectedValue(
        Object.assign(new Error('SMTP rejected recipient@example.test'), {
          code: 'EENVELOPE',
          responseCode: 550,
        }),
      );
      await queue.process(handler);
      await vi.waitFor(
        async () => {
          const [job] = await boss.findJobs(name, { id });
          expect(job).toMatchObject({
            state: 'failed',
            retryCount: 0,
            retryLimit: 0,
          });
        },
        { timeout: 10000 },
      );
      expect(handler).toHaveBeenCalledExactlyOnceWith({
        subject: 'Queued mail',
      });
      expect(logError).toHaveBeenCalledWith(`Job ${id} failed`);
    } finally {
      logError.mockRestore();
      await factory.beforeApplicationShutdown();
    }
  },
  30000,
);
