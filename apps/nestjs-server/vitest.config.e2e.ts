import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Direct, offline runs use mocked queues and exercise routes without opening a database.
    env:
      process.env.RUN_DB_TESTS === '1'
        ? {}
        : {
            DATABASE_URL: 'postgresql://localhost:1/unused',
            WEB_CLIENT_BASE_URL: 'http://localhost:5173',
            SERVER_BASE_URL: 'http://localhost:3000',
            BETTER_AUTH_SECRET: 'offline-only-integration-test-session-secret',
            SMTP_URL: 'smtp://localhost:1',
            MAIL_FROM_NAME: 'Quiz Mail',
            MAIL_FROM: 'auth@example.test',
          },
  },
});
