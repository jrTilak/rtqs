import { z } from 'zod';

export const createQuizSchema = z.strictObject({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).nullable().optional(),
});

export type CreateQuizDto = z.infer<typeof createQuizSchema>;
