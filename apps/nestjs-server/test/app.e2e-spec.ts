import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { QueueFactory } from '@/modules/queue/queue.factory.js';
import { AppModule } from '@/app.module.js';

describe('AppModule (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(QueueFactory)
      .useValue({ create: async () => ({ process: vi.fn() }) })
      .compile();

    app = moduleFixture.createNestApplication({ bodyParser: false });
    await app.init();
  });

  it('returns 404 for GET /', () => {
    return request(app.getHttpServer()).get('/').expect(404);
  });

  it('requires a session to create an organization', () => {
    return request(app.getHttpServer())
      .post('/api/auth/organization/create')
      .send({ name: 'Example', slug: 'example' })
      .expect(401);
  });

  it('requires a session to read the member directory', () => {
    return request(app.getHttpServer())
      .get('/api/organizations/example/members')
      .expect(401);
  });

  it('requires a session to search organization members through Better Auth', () => {
    return request(app.getHttpServer())
      .get('/api/auth/organization/search-members')
      .expect(401);
  });

  it('disables social sign-in', () =>
    request(app.getHttpServer())
      .post('/api/auth/sign-in/social')
      .send({ provider: 'google' })
      .expect(404));

  afterEach(async () => {
    await app.close();
  });
});
