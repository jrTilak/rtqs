import { z } from 'zod';
import { createQuestionSchema } from './create-question.dto.js';

const questionId = z.uuid().toLowerCase();
const batchLimit = 100;

export const createQuestionsSchema = z.strictObject({
  questions: z.array(createQuestionSchema).min(1).max(batchLimit),
});

export const updateQuestionsSchema = z.strictObject({
  questions: z
    .array(createQuestionSchema.extend({ id: questionId }))
    .min(1)
    .max(batchLimit)
    .refine(
      (items) => new Set(items.map(({ id }) => id)).size === items.length,
      'Question IDs must be unique',
    ),
});

export const deleteQuestionsSchema = z.strictObject({
  ids: z
    .array(questionId)
    .min(1)
    .max(batchLimit)
    .refine(
      (ids) => new Set(ids).size === ids.length,
      'Question IDs must be unique',
    ),
});

export type CreateQuestionsDto = z.infer<typeof createQuestionsSchema>;
export type UpdateQuestionsDto = z.infer<typeof updateQuestionsSchema>;
export type DeleteQuestionsDto = z.infer<typeof deleteQuestionsSchema>;
