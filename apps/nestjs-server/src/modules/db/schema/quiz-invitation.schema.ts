import {
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { quiz } from './quiz.schema.js';
import { quizLevel, quizRound } from './quiz-setup.schema.js';

const recipient = {
  email: text('email').notNull(),
  invitedAt: timestamp('invited_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  joinedAt: timestamp('joined_at', { withTimezone: true }),
};

export const quizInvitation = pgTable(
  'quiz_invitation',
  {
    targetId: uuid('quiz_id')
      .notNull()
      .references(() => quiz.id, { onDelete: 'cascade' }),
    ...recipient,
  },
  (table) => [primaryKey({ columns: [table.targetId, table.email] })],
);

export const levelInvitation = pgTable(
  'quiz_level_invitation',
  {
    targetId: uuid('level_id')
      .notNull()
      .references(() => quizLevel.id, { onDelete: 'cascade' }),
    ...recipient,
  },
  (table) => [primaryKey({ columns: [table.targetId, table.email] })],
);

export const roundInvitation = pgTable(
  'quiz_round_invitation',
  {
    targetId: uuid('round_id')
      .notNull()
      .references(() => quizRound.id, { onDelete: 'cascade' }),
    ...recipient,
  },
  (table) => [primaryKey({ columns: [table.targetId, table.email] })],
);
