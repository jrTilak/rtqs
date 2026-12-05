import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '@/app.module.js';
import { EnvService } from '@/modules/env/env.service.js';
import { MailQueueName } from '@/modules/mail/const.js';
import { MailService } from '@/modules/mail/mail.service.js';
import { QueueFactory } from '@/modules/queue/queue.factory.js';

it.runIf(process.env.RUN_DB_TESTS === '1')(
  'returns a delivery error when the sign-in link cannot be queued',
  async () => {
    const send = vi.fn().mockRejectedValue(new Error('Database unavailable'));
    const fixture = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(MailService)
      .useValue({ send })
      .overrideProvider(QueueFactory)
      .useValue({})
      .compile();
    const app = fixture.createNestApplication({ bodyParser: false });
    try {
      await app.init();
      const email = `signin-${randomUUID()}@example.test`;
      const response = await request(app.getHttpServer())
        .post('/api/auth/sign-in/magic-link')
        .set(
          'Origin',
          new URL(app.get(EnvService).get('WEB_CLIENT_BASE_URL')).origin,
        )
        .send({ email })
        .expect(502);
      expect(response.body.message).toBe(
        'Couldn’t send your sign-in link. Please try again.',
      );
      expect(send).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ to: email }),
        { queue: MailQueueName.HighPriority, template: 'magic-link' },
      );
    } finally {
      await app.close();
    }
  },
);
