import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getDrizzleToken } from '@nestjs/drizzle';
import { AuthService } from '@thallesp/nestjs-better-auth';
import type { Auth } from 'better-auth';
import type { testUtils } from 'better-auth/plugins';
import { eq, sql } from 'drizzle-orm';
import request from 'supertest';
import { AppModule } from '@/app.module.js';
import type { Database } from '@/modules/db/db.module.js';
import {
  quizInvitation,
  levelInvitation,
  roundInvitation,
} from '@/modules/db/schema/index.js';
import { MailService } from '@/modules/mail/mail.service.js';

describe.runIf(process.env.RUN_DB_TESTS === '1')(
  'quiz participation invitations',
  () => {
    let app: INestApplication;
    let http: ReturnType<typeof request>;
    let owner: string;
    let quizUrl: string, levelUrl: string, roundUrl: string;
    let orgId: string, quizId: string, levelId: string, roundId: string;
    let createAccount: (email: string, verified?: boolean) => Promise<string>;
    const address = () => randomUUID() + '@example.test';
    const invite = (scope: string, emails: string[]) =>
      http
        .post(scope + '/invitations')
        .set('Cookie', owner)
        .send({ emails });
    const revoke = (scope: string, emails: string[]) =>
      http
        .delete(scope + '/invitations')
        .set('Cookie', owner)
        .send({ emails });
    const join = (scope: string, cookie: string) =>
      http.post(scope + '/join').set('Cookie', cookie);

    beforeAll(async () => {
      const fixture = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();
      app = fixture.createNestApplication({ bodyParser: false });
      await app.init();
      http = request(app.getHttpServer());
      const auth =
        app.get<AuthService<Auth<{ plugins: [ReturnType<typeof testUtils>] }>>>(
          AuthService,
        ).instance;
      const { test } = await auth.$context;
      createAccount = async (email, emailVerified = true) => {
        const user = await test.saveUser(
          test.createUser({ email, emailVerified }),
        );
        return (await test.getAuthHeaders({ userId: user.id })).get('cookie')!;
      };
      owner = await createAccount(address());
      const org = await http
        .post('/api/auth/organization/create')
        .set('Cookie', owner)
        .send({ name: 'Hosts', slug: randomUUID() })
        .expect(200);
      orgId = org.body.id;
    });

    beforeEach(async () => {
      const collection = '/api/organizations/' + orgId + '/quizzes';
      const create = async (url: string, title: string): Promise<string> => {
        const result = await http
          .post(url)
          .set('Cookie', owner)
          .send({ title })
          .expect(201);
        return result.body.id;
      };
      quizId = await create(collection, 'Spelling');
      quizUrl = collection + '/' + quizId;
      levelId = await create(quizUrl + '/levels', 'Final');
      levelUrl = quizUrl + '/levels/' + levelId;
      roundId = await create(levelUrl + '/rounds', 'Round one');
      roundUrl = levelUrl + '/rounds/' + roundId;
    });

    afterAll(async () => {
      await app?.close();
    });

    it('invites unregistered addresses once per scope and delivers private email', async () => {
      const email = address(),
        second = address();
      await invite(quizUrl, [email, 'invalid']).expect(400);
      await http
        .get(quizUrl + '/invitations')
        .set('Cookie', owner)
        .expect(200, []);
      const invitations = await invite(quizUrl, [
        '  ' + email.toUpperCase() + ' ',
        second,
        email,
      ]).expect(201);
      expect(
        invitations.body.map((row: { email: string }) => row.email),
      ).toEqual([email, second].sort());
      await invite(quizUrl, [second, email]).expect(201, invitations.body);
      for (const recipient of [email, second]) {
        await vi.waitFor(
          async () => {
            const search = new URL('/api/v1/search', process.env.MAILPIT_URL);
            search.searchParams.set('query', 'to:' + recipient);
            const { messages } = await (await fetch(search)).json();
            expect(messages).toHaveLength(1);
            const message = await (
              await fetch(
                new URL(
                  '/api/v1/message/' + messages[0].ID,
                  process.env.MAILPIT_URL,
                ),
              )
            ).json();
            expect(message.To).toMatchObject([{ Address: recipient }]);
            expect(message.Text).toContain(quizUrl + '/participation');
            expect(message.Text).not.toContain(
              recipient === email ? second : email,
            );
          },
          { timeout: 10000 },
        );
      }
      const participant = await createAccount(email);
      const joined = await join(quizUrl, participant).expect(200);
      expect(joined.body).toMatchObject({
        email,
        targetId: quizId,
        joinedAt: expect.any(String),
      });
      await join(quizUrl, participant).expect(200, joined.body);
      await join(levelUrl, participant).expect(403);
      await join(roundUrl, participant).expect(403);
      await join(quizUrl, await createAccount(second, false)).expect(403);
      await http
        .get(quizUrl + '/invitations')
        .set('Cookie', participant)
        .expect(403);
      await http
        .post(quizUrl + '/invitations')
        .set('Cookie', participant)
        .send({ emails: [address()] })
        .expect(403);
      await http.post(quizUrl + '/join').expect(401);
      await join(quizUrl, owner).send({ email }).expect(403);
    }, 30000);

    it('checks all invitations for the same verified email, including after joining or revoking', async () => {
      const email = address();
      const participant = await createAccount(email);
      await invite(roundUrl, [email]).expect(201);
      await join(roundUrl, participant).expect(403);
      await invite(levelUrl, [email]).expect(201);
      await join(levelUrl, participant).expect(403);
      await join(roundUrl, participant).expect(403);
      await invite(quizUrl, [email]).expect(201);
      await join(levelUrl, participant).expect(200);
      await join(roundUrl, participant).expect(200);
      const sibling = await http
        .post(levelUrl + '/rounds')
        .set('Cookie', owner)
        .send({ title: 'Other round' })
        .expect(201);
      await join(levelUrl + '/rounds/' + sibling.body.id, participant).expect(
        403,
      );
      await revoke(levelUrl, [email]).expect(204);
      await join(roundUrl, participant).expect(403);
      await http
        .get(roundUrl + '/participation')
        .set('Cookie', participant)
        .expect(403);
      await join(quizUrl, participant).expect(200);
      await invite(levelUrl, [email]).expect(201);
      await revoke(quizUrl, [email]).expect(204);
      await join(roundUrl, participant).expect(403);
      await join(levelUrl, participant).expect(403);
      await join(quizUrl, participant).expect(403);
    });

    it('keeps batches atomic if enqueueing fails and deletes invitations with their target', async () => {
      const emails = [address(), address()];
      const db = app.get<Database>(getDrizzleToken());
      const mail = app.get(MailService);
      const send = mail.send.bind(mail);
      const enqueue = vi
        .spyOn(mail, 'send')
        .mockImplementationOnce(send)
        .mockRejectedValueOnce(new Error('Test queue unavailable'));
      try {
        await invite(quizUrl, emails).expect(500);
        await http
          .get(quizUrl + '/invitations')
          .set('Cookie', owner)
          .expect(200, []);
        const queued = await db.execute(sql`
          select id from pgboss.job where name = 'mail-regular'
          and data->>'to' in (${emails[0]}, ${emails[1]})
        `);
        expect(queued.rows).toEqual([]);
      } finally {
        enqueue.mockRestore();
      }
      for (const scope of [quizUrl, levelUrl, roundUrl])
        await invite(scope, emails).expect(201);
      await http.delete(levelUrl).set('Cookie', owner).expect(204);
      expect(
        await db
          .select()
          .from(levelInvitation)
          .where(eq(levelInvitation.targetId, levelId)),
      ).toEqual([]);
      expect(
        await db
          .select()
          .from(roundInvitation)
          .where(eq(roundInvitation.targetId, roundId)),
      ).toEqual([]);
      await http.delete(quizUrl).set('Cookie', owner).expect(204);
      expect(
        await db
          .select()
          .from(quizInvitation)
          .where(eq(quizInvitation.targetId, quizId)),
      ).toEqual([]);
    });
  },
);
