import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import { z } from 'zod';
import { EnvModule } from '@/modules/env/env.module.js';
import { QueueModule } from '@/modules/queue/queue.module.js';
import { QueueFactory } from '@/modules/queue/queue.factory.js';

it.runIf(process.env.RUN_DB_TESTS === '1')(
  'a new worker processes a validated job after the producer shuts down',
  async () => {
    const name = 'test-' + randomUUID();
    const schema = z.strictObject({ x: z.number(), y: z.string() });
    const boot = () =>
      Test.createTestingModule({ imports: [EnvModule, QueueModule] }).compile();
    const producer = await boot();
    try {
      const queue = await producer.get(QueueFactory).create(name, schema);
      await expect(queue.add({ x: NaN, y: 'invalid' })).rejects.toThrow();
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
            y: 'saved',
          }),
        { timeout: 10000 },
      );
    } finally {
      await consumer.close();
    }
  },
  30000,
);
