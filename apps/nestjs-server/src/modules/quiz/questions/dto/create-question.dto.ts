import { z } from 'zod';

export const createQuestionSchema = z.strictObject({
  prompt: z.string().trim().min(1).max(5000),
});

export type CreateQuestionDto = z.infer<typeof createQuestionSchema>;
