import type { z } from 'zod';
import { createQuestionSchema } from './create-question.dto.js';

export const updateQuestionSchema = createQuestionSchema
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    'Provide at least one question field',
  );

export type UpdateQuestionDto = z.infer<typeof updateQuestionSchema>;
