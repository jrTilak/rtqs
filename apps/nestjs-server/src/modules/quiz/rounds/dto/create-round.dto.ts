import { z } from 'zod';

export const createRoundSchema = z.strictObject({
  title: z.string().trim().min(1).max(200),
});

export type CreateRoundDto = z.infer<typeof createRoundSchema>;
