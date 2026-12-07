import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import { getDrizzleToken } from '@nestjs/drizzle';
import { inArray } from 'drizzle-orm';
import type { Database } from '@/modules/db/db.module.js';
import {
  quizLevel,
  quizRound,
  quizQuestion,
} from '@/modules/db/schema/index.js';
import type { INestApplication } from '@nestjs/common';
import { AuthService } from '@thallesp/nestjs-better-auth';
import type { Auth } from 'better-auth';
import type { testUtils } from 'better-auth/plugins';
import request from 'supertest';
import { AppModule } from '@/app.module.js';
import { QueueFactory } from '@/modules/queue/queue.factory.js';

describe.runIf(process.env.RUN_DB_TESTS === '1')(
  'organization quiz API',
  () => {
    let app: INestApplication;
    let http: ReturnType<typeof request>;
    let owner: string, admin: string, guest: string, outsider: string;
    let guestMemberId: string;
    let orgId: string, collection: string, otherCollection: string;

    beforeAll(async () => {
      const fixture = await Test.createTestingModule({ imports: [AppModule] })
        .overrideProvider(QueueFactory)
        .useValue({ create: async () => ({ process: vi.fn() }) })
        .compile();
      app = fixture.createNestApplication({ bodyParser: false });
      await app.init();
      http = request(app.getHttpServer());
      const auth =
        app.get<AuthService<Auth<{ plugins: [ReturnType<typeof testUtils>] }>>>(
          AuthService,
        ).instance;
      const { test } = await auth.$context;
      async function actor() {
        const user = await test.saveUser(
          test.createUser({ email: randomUUID() + '@example.test' }),
        );
        const headers = await test.getAuthHeaders({ userId: user.id });
        return { id: user.id, cookie: headers.get('cookie')! };
      }
      const [a, b, c, d] = await Promise.all([
        actor(),
        actor(),
        actor(),
        actor(),
      ]);
      owner = a.cookie;
      admin = b.cookie;
      guest = c.cookie;
      outsider = d.cookie;
      async function organization(cookie: string): Promise<string> {
        const result = await http
          .post('/api/auth/organization/create')
          .set('Cookie', cookie)
          .send({ name: 'Quiz setup', slug: randomUUID() })
          .expect(200);
        return result.body.id;
      }
      orgId = await organization(owner);
      collection = '/api/organizations/' + orgId + '/quizzes';
      otherCollection =
        '/api/organizations/' + (await organization(outsider)) + '/quizzes';
      await test.addMember!({
        organizationId: orgId,
        userId: b.id,
        role: 'admin',
      });
      const guestMember = await test.addMember!({
        organizationId: orgId,
        userId: c.id,
        role: 'member',
      });
      guestMemberId = String(guestMember.id);
      for (const cookie of [admin, guest]) {
        await http
          .post('/api/auth/organization/set-active')
          .set('Cookie', cookie)
          .send({ organizationId: orgId })
          .expect(200);
      }
    });

    afterAll(async () => {
      await app?.close();
    });

    it('creates, lists, reopens, edits and deletes a draft within its organization', async () => {
      const created = await http
        .post(collection)
        .set('Cookie', owner)
        .send({ title: '  Winter Quiz  ', description: 'Roundup' })
        .expect(201);
      expect(created.body).toMatchObject({
        organizationId: orgId,
        title: 'Winter Quiz',
        description: 'Roundup',
        status: 'draft',
      });
      const url = collection + '/' + created.body.id;
      await http
        .get(collection)
        .set('Cookie', guest)
        .expect(200, [created.body]);
      await http.get(url).set('Cookie', guest).expect(200, created.body);
      await http
        .patch(url)
        .set('Cookie', admin)
        .send({ description: null })
        .expect(200);
      const edited = await http.get(url).set('Cookie', owner).expect(200);
      expect(edited.body).toMatchObject({
        title: 'Winter Quiz',
        description: null,
      });

      await http.get(otherCollection).set('Cookie', outsider).expect(200, []);
      const foreignId = otherCollection + '/' + created.body.id;
      await http.get(foreignId).set('Cookie', outsider).expect(404);
      await http
        .patch(foreignId)
        .set('Cookie', outsider)
        .send({ title: 'Other' })
        .expect(404);
      await http.delete(foreignId).set('Cookie', outsider).expect(404);

      await http
        .patch(url)
        .set('Cookie', guest)
        .send({ title: 'Other' })
        .expect(403);
      await http.delete(url).set('Cookie', guest).expect(403);
      await http.patch(url).set('Cookie', owner).send({}).expect(400);
      await http.delete(url).set('Cookie', admin).expect(204);
      await http.get(url).set('Cookie', owner).expect(404);
    });

    it('checks authentication, membership, and write permissions', async () => {
      await http.get(collection).expect(401);
      await http.get(collection).set('Cookie', outsider).expect(403);
      await http
        .post(collection)
        .set('Cookie', outsider)
        .send({ title: 'Wrong organization' })
        .expect(403);
      await http
        .post(collection)
        .set('Cookie', guest)
        .send({ title: 'Guest quiz' })
        .expect(403);
    });

    it('uses current edit permissions when the same session changes roles', async () => {
      const setGuestRole = (role: 'admin' | 'member') =>
        http
          .post('/api/auth/organization/update-member-role')
          .set('Cookie', owner)
          .send({ organizationId: orgId, memberId: guestMemberId, role })
          .expect(200);
      await setGuestRole('admin');
      try {
        const created = await http
          .post(collection)
          .set('Cookie', guest)
          .send({
            title: 'Editable draft',
            description: 'Keep this description',
          })
          .expect(201);
        const url = collection + '/' + created.body.id;
        const edited = await http
          .patch(url)
          .set('Cookie', guest)
          .send({ title: 'Renamed' })
          .expect(200);
        expect(edited.body).toMatchObject({
          title: 'Renamed',
          description: 'Keep this description',
        });
        await setGuestRole('member');
        await http
          .patch(url)
          .set('Cookie', guest)
          .send({ title: 'Denied' })
          .expect(403);
        await http.get(url).set('Cookie', guest).expect(200, edited.body);
        await http.delete(url).set('Cookie', owner).expect(204);
      } finally {
        await setGuestRole('member');
      }
    });

    it('rejects blank titles and server-managed fields', async () => {
      for (const body of [
        { title: '  ' },
        { title: 'Quiz', organizationId: orgId },
        { title: 'Quiz', status: 'live' },
      ]) {
        await http.post(collection).set('Cookie', owner).send(body).expect(400);
      }
    });

    describe('ordered quiz setup', () => {
      let quizUrl: string;
      let levels: string;

      beforeEach(async () => {
        const quiz = await http
          .post(collection)
          .set('Cookie', owner)
          .send({ title: 'Competition setup' })
          .expect(201);
        quizUrl = collection + '/' + quiz.body.id;
        levels = quizUrl + '/levels';
      });

      afterEach(async () => {
        await http.delete(quizUrl).set('Cookie', owner).expect(204);
      });

      async function createItem(path: string, input: Record<string, unknown>) {
        const response = await http
          .post(path)
          .set('Cookie', admin)
          .send(input)
          .expect(201);
        return response.body as { id: string; order: number };
      }

      const reorder = (path: string, ids: string[]) =>
        http
          .put(path + '/order')
          .set('Cookie', admin)
          .send({ ids });

      it.each(['levels', 'rounds', 'questions'])(
        'persists edits and sibling order for %s',
        async (kind) => {
          let path = levels;
          if (kind !== 'levels') {
            const level = await createItem(path, { title: 'Qualifiers' });
            path += '/' + level.id + '/rounds';
          }
          if (kind === 'questions') {
            const round = await createItem(path, { title: 'Opening round' });
            path += '/' + round.id + '/questions';
          }
          const field = kind === 'questions' ? 'prompt' : 'title';
          const first = await createItem(path, { [field]: 'First' });
          const second = await createItem(path, { [field]: 'Second' });
          expect([first.order, second.order]).toEqual([0, 1]);
          const secondUrl = path + '/' + second.id;
          await http
            .patch(secondUrl)
            .set('Cookie', guest)
            .send({ [field]: 'Denied' })
            .expect(403);
          await http
            .patch(secondUrl)
            .set('Cookie', admin)
            .send({ [field]: '  Revised  ' })
            .expect(200);
          const desired = [second.id, first.id];
          await http
            .put(path + '/order')
            .set('Cookie', guest)
            .send({ ids: desired })
            .expect(403);
          await reorder(
            path,
            desired.map((id) => id.toUpperCase()),
          ).expect(204);
          for (const invalid of [
            [first.id],
            [first.id, first.id],
            [first.id, randomUUID()],
          ]) {
            await reorder(path, invalid).expect(400);
          }
          const listed = await http.get(path).set('Cookie', guest).expect(200);
          expect(listed.body).toMatchObject([
            { id: second.id, order: 0, [field]: 'Revised' },
            { id: first.id, order: 1, [field]: 'First' },
          ]);
          await http
            .get(secondUrl)
            .set('Cookie', guest)
            .expect(200, listed.body[0]);
          await http.delete(secondUrl).set('Cookie', admin).expect(204);
          await http.get(secondUrl).set('Cookie', admin).expect(404);
          const remaining = await http
            .get(path)
            .set('Cookie', guest)
            .expect(200);
          expect(remaining.body).toMatchObject([{ id: first.id, order: 0 }]);
        },
      );

      it('scopes questions to their full parent path', async () => {
        const first = await createItem(levels, { title: 'First level' });
        const final = await createItem(levels, { title: 'Final' });
        const rounds = levels + '/' + first.id + '/rounds';
        const finalRounds = levels + '/' + final.id + '/rounds';
        const round = await createItem(rounds, { title: 'Opening round' });
        const finalRound = await createItem(finalRounds, {
          title: 'Championship',
        });
        const finalRoundUrl = finalRounds + '/' + finalRound.id;
        const questions = rounds + '/' + round.id + '/questions';
        const question = await createItem(questions, {
          prompt: 'Opening question?',
        });
        const finalQuestions = finalRoundUrl + '/questions';
        const finalistQuestion = await createItem(finalQuestions, {
          prompt: 'Final question?',
        });
        await reorder(questions, [finalistQuestion.id]).expect(400);
        await reorder(rounds, [finalRound.id]).expect(400);
        await http
          .delete(finalQuestions + '/' + question.id)
          .set('Cookie', admin)
          .expect(404);
        await http
          .post(finalRounds + '/' + round.id + '/questions')
          .set('Cookie', admin)
          .send({ prompt: 'Mismatched level' })
          .expect(404);
        const foreignLevels =
          quizUrl.replace(collection, otherCollection) + '/levels';
        await http.get(foreignLevels).set('Cookie', outsider).expect(404);
        await http
          .post(foreignLevels)
          .set('Cookie', outsider)
          .send({ title: 'Other' })
          .expect(404);
        await http
          .delete(levels + '/' + first.id)
          .set('Cookie', admin)
          .expect(204);
        await http.get(questions).set('Cookie', guest).expect(404);
        await http
          .get(finalQuestions)
          .set('Cookie', guest)
          .expect(200, [finalistQuestion]);
        await http
          .get(finalRoundUrl)
          .set('Cookie', guest)
          .expect(200, finalRound);
      });

      async function expectRowsDeleted(
        table: typeof quizLevel | typeof quizRound | typeof quizQuestion,
        ids: string[],
      ) {
        const db = app.get<Database>(getDrizzleToken());
        expect(
          await db
            .select({ id: table.id })
            .from(table)
            .where(inArray(table.id, ids)),
        ).toEqual([]);
      }

      it('deletes descendants and compacts the affected sibling list at each level', async () => {
        const first = await createItem(levels, { title: 'First' });
        const second = await createItem(levels, { title: 'Second' });
        const rounds = levels + '/' + first.id + '/rounds';
        const early = await createItem(rounds, { title: 'Early' });
        const late = await createItem(rounds, { title: 'Late' });
        const earlyPrompt = await createItem(
          rounds + '/' + early.id + '/questions',
          { prompt: 'Early?' },
        );
        const lateQuestions = rounds + '/' + late.id + '/questions';
        const latePrompt = await createItem(lateQuestions, { prompt: 'Late?' });
        await http
          .delete(rounds + '/' + early.id)
          .set('Cookie', admin)
          .expect(204);
        await expectRowsDeleted(quizQuestion, [earlyPrompt.id]);
        await http
          .get(rounds)
          .set('Cookie', guest)
          .expect(200, [{ ...late, order: 0 }]);
        await http
          .get(lateQuestions)
          .set('Cookie', guest)
          .expect(200, [latePrompt]);

        await http
          .delete(levels + '/' + first.id)
          .set('Cookie', admin)
          .expect(204);
        await expectRowsDeleted(quizRound, [early.id, late.id]);
        await expectRowsDeleted(quizQuestion, [latePrompt.id]);
        await http
          .get(levels)
          .set('Cookie', guest)
          .expect(200, [{ ...second, order: 0 }]);

        const doomedQuiz = await http
          .post(collection)
          .set('Cookie', owner)
          .send({ title: 'Temporary quiz' })
          .expect(201);
        const doomedUrl = collection + '/' + doomedQuiz.body.id;
        const level = await createItem(doomedUrl + '/levels', {
          title: 'Level',
        });
        const descendants = doomedUrl + '/levels/' + level.id + '/rounds';
        const round = await createItem(descendants, { title: 'Round' });
        const question = await createItem(
          descendants + '/' + round.id + '/questions',
          { prompt: 'Question?' },
        );
        await http.delete(doomedUrl).set('Cookie', owner).expect(204);
        await expectRowsDeleted(quizLevel, [level.id]);
        await expectRowsDeleted(quizRound, [round.id]);
        await expectRowsDeleted(quizQuestion, [question.id]);
        await http
          .get(levels)
          .set('Cookie', guest)
          .expect(200, [{ ...second, order: 0 }]);
      });

      it('creates, edits, and deletes question batches while retaining survivor order', async () => {
        const level = await createItem(levels, { title: 'Level' });
        const rounds = levels + '/' + level.id + '/rounds';
        const round = await createItem(rounds, { title: 'Round' });
        const path = rounds + '/' + round.id + '/questions';
        const bulk = path + '/bulk';
        const existing = await createItem(path, { prompt: 'Original' });
        const questions = ['One', 'Two', 'Three'].map((prompt) => ({ prompt }));
        await http
          .post(bulk)
          .set('Cookie', guest)
          .send({ questions })
          .expect(403);
        const created = await http
          .post(bulk)
          .set('Cookie', admin)
          .send({ questions })
          .expect(201);
        expect(created.body).toMatchObject([
          { prompt: 'One', order: 1 },
          { prompt: 'Two', order: 2 },
          { prompt: 'Three', order: 3 },
        ]);
        const [first, middle, last] = created.body;
        const updates = {
          questions: [
            { id: last.id, prompt: 'Third' },
            { id: first.id, prompt: 'First' },
          ],
        };
        await http.patch(bulk).set('Cookie', guest).send(updates).expect(403);
        const edited = await http
          .patch(bulk)
          .set('Cookie', admin)
          .send(updates)
          .expect(200);
        expect(edited.body).toEqual([
          { ...first, prompt: 'First' },
          { ...last, prompt: 'Third' },
        ]);
        const removal = { ids: [middle.id, existing.id] };
        await http.delete(bulk).set('Cookie', guest).send(removal).expect(403);
        await http.delete(bulk).set('Cookie', admin).send(removal).expect(204);
        await http
          .get(path)
          .set('Cookie', guest)
          .expect(200, [
            { ...first, prompt: 'First', order: 0 },
            { ...last, prompt: 'Third', order: 1 },
          ]);
        expect((await createItem(path, { prompt: 'Next' })).order).toBe(2);
      });

      it('rolls back invalid or cross-round batches', async () => {
        const level = await createItem(levels, { title: 'Level' });
        const rounds = levels + '/' + level.id + '/rounds';
        const first = await createItem(rounds, { title: 'First' });
        const second = await createItem(rounds, { title: 'Second' });
        const path = rounds + '/' + first.id + '/questions';
        const otherPath = rounds + '/' + second.id + '/questions';
        const local = await createItem(path, { prompt: 'Local' });
        const foreign = await createItem(otherPath, { prompt: 'Foreign' });
        const bulk = path + '/bulk';

        await http
          .post(bulk)
          .set('Cookie', admin)
          .send({ questions: [{ prompt: 'Valid' }, { prompt: ' ' }] })
          .expect(400);
        for (const [ids, status] of [
          [[local.id, foreign.id], 404],
          [[local.id, randomUUID()], 404],
          [[local.id, local.id.toUpperCase()], 400],
          [[], 400],
        ] as const) {
          await http
            .patch(bulk)
            .set('Cookie', admin)
            .send({ questions: ids.map((id) => ({ id, prompt: 'Changed' })) })
            .expect(status);
          await http
            .delete(bulk)
            .set('Cookie', admin)
            .send({ ids })
            .expect(status);
        }
        await http.get(path).set('Cookie', guest).expect(200, [local]);
        await http.get(otherPath).set('Cookie', guest).expect(200, [foreign]);
      });

      it('assigns distinct consecutive order values to concurrent appends', async () => {
        const created = await Promise.all(
          ['One', 'Two', 'Three', 'Four'].map((title) =>
            createItem(levels, { title }),
          ),
        );
        const listed = await http.get(levels).set('Cookie', guest).expect(200);
        expect(listed.body).toEqual(
          created.sort((left, right) => left.order - right.order),
        );
        expect(created.map(({ order }) => order)).toEqual([0, 1, 2, 3]);
      });
    });
  },
);
