import { index, integer, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { quiz } from './quiz.schema.js';

export const quizLevel = pgTable(
  'quiz_level',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    quizId: uuid('quiz_id')
      .notNull()
      .references(() => quiz.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    order: integer('position').notNull(),
  },
  (table) => [index('quiz_level_order_idx').on(table.quizId, table.order)],
);

export const quizRound = pgTable(
  'quiz_round',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    levelId: uuid('level_id')
      .notNull()
      .references(() => quizLevel.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    order: integer('position').notNull(),
  },
  (table) => [index('quiz_round_order_idx').on(table.levelId, table.order)],
);

export const quizQuestion = pgTable(
  'quiz_question',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    roundId: uuid('round_id')
      .notNull()
      .references(() => quizRound.id, { onDelete: 'cascade' }),
    prompt: text('prompt').notNull(),
    order: integer('position').notNull(),
  },
  (table) => [index('quiz_question_order_idx').on(table.roundId, table.order)],
);
