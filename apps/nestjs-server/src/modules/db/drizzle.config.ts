import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/modules/db/schema/index.ts',
  out: './src/modules/db/migrations',
  dbCredentials: { url: process.env.DATABASE_URL ?? '' },
});
