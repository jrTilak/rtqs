import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '@/app.module.js';
import { EnvService } from '@/modules/env/env.service.js';

// Requires a migrated test database and Mailpit with SMTP_URL for delivery and MAILPIT_URL for inbox assertions.
it.runIf(process.env.RUN_DB_TESTS === '1')(
  'delivers magic links, invitations, and resends through the configured mailbox',
  async () => {
    const fixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const app = fixture.createNestApplication({ bodyParser: false });
    await app.init();
    try {
      const http = request(app.getHttpServer());
      const appName = app.get(EnvService).get('APP_NAME');
      const id = randomUUID();
      const owner = 'owner-' + id + '@example.test';
      const guest = 'guest-' + id + '@example.test';
      async function messages(to: string) {
        const url = new URL('/api/v1/search', process.env.MAILPIT_URL);
        url.searchParams.set('query', 'to:' + to);
        const response = await fetch(url);
        expect(response.ok).toBe(true);
        return (await response.json()).messages as {
          ID: string;
          Subject: string;
        }[];
      }
      await http
        .post('/api/auth/sign-in/magic-link')
        .send({ email: owner, callbackURL: '/' })
        .expect(200);
      await vi.waitFor(
        async () => expect(await messages(owner)).toHaveLength(1),
        { timeout: 10000 },
      );
      const [login] = await messages(owner);
      expect(login.Subject).toBe(`Your ${appName} sign-in link`);
      const message = await fetch(
        new URL('/api/v1/message/' + login.ID, process.env.MAILPIT_URL),
      );
      const { Text: body } = (await message.json()) as { Text: string };
      expect(body).toContain(`sign in to ${appName}`);
      const link = new URL(body.match(/^https?:\/\/\S+/m)![0]);
      const verified = await http.get(link.pathname + link.search).expect(302);
      const cookie = (verified.headers['set-cookie'] as unknown as string[])
        .map((value) => value.split(';')[0])
        .join('; ');
      const org = await http
        .post('/api/auth/organization/create')
        .set('Cookie', cookie)
        .send({ name: 'Quiz', slug: id })
        .expect(200);
      let invitationUrl: URL;
      for (const resend of [false, true]) {
        const invite = await http
          .post('/api/auth/organization/invite-member')
          .set('Cookie', cookie)
          .send({
            organizationId: org.body.id,
            role: 'member',
            email: guest,
            resend,
          })
          .expect(200);
        invitationUrl = new URL(
          `/invitation/org/${encodeURIComponent(invite.body.id)}`,
          app.get(EnvService).get('WEB_CLIENT_BASE_URL'),
        );
      }
      await vi.waitFor(
        async () =>
          expect((await messages(guest)).map((mail) => mail.Subject)).toEqual([
            `Invitation to join Quiz on ${appName}`,
            `Invitation to join Quiz on ${appName}`,
          ]),
        { timeout: 10000 },
      );
      for (const { ID } of await messages(guest)) {
        const response = await fetch(
          new URL('/api/v1/message/' + ID, process.env.MAILPIT_URL),
        );
        expect((await response.json()).Text).toContain(invitationUrl!.href);
      }
    } finally {
      await app.close();
    }
  },
  30000,
);
