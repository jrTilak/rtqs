import type { z } from 'zod';
import { createQuizSchema } from './create-quiz.dto.js';

export const updateQuizSchema = createQuizSchema
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    'Provide at least one quiz field',
  );

export type UpdateQuizDto = z.infer<typeof updateQuizSchema>;
