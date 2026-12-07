import { z } from 'zod';

export const createLevelSchema = z.strictObject({
  title: z.string().trim().min(1).max(200),
});

export type CreateLevelDto = z.infer<typeof createLevelSchema>;
