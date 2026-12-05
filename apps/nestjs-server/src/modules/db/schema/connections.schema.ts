import { sql } from 'drizzle-orm';
import {
  boolean,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { organization } from './organization.schema.js';
import { session } from './auth.schema.js';

export const gmailConnection = pgTable(
  'gmail_connection',
  {
    id: text('id').primaryKey(),
    organizationId: text('organization_id')
      .notNull()
      .references(() => organization.id, { onDelete: 'cascade' }),
    googleSubject: text('google_subject').notNull(),
    email: text('email').notNull(),
    refreshToken: text('refresh_token').notNull(),
    primary: boolean('is_primary').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [
    unique().on(t.organizationId, t.googleSubject),
    uniqueIndex('gmail_one_primary_per_org')
      .on(t.organizationId)
      .where(sql`${t.primary}`),
  ],
);

export const gmailConsent = pgTable('gmail_consent', {
  sessionId: text('session_id')
    .primaryKey()
    .references(() => session.id, { onDelete: 'cascade' }),
  organizationId: text('organization_id')
    .notNull()
    .references(() => organization.id, { onDelete: 'cascade' }),
  stateHash: text('state_hash').notNull(),
  verifier: text('verifier').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
});
