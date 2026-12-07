import { relations } from 'drizzle-orm';
import { user, session, account } from './auth.schema.js';
import { member, invitation } from './organization.schema.js';

export * from './auth.schema.js';
export * from './organization.schema.js';
export * from './connections.schema.js';
export * from './quiz.schema.js';
export * from './quiz-setup.schema.js';
export * from './quiz-invitation.schema.js';

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  members: many(member),
  invitations: many(invitation),
}));
