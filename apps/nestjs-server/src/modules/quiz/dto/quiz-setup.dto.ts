import { z } from 'zod';

export const quizPathSchema = z.object({
  organizationId: z.string().min(1),
  quizId: z.uuid(),
});
export const levelPathSchema = quizPathSchema.extend({ levelId: z.uuid() });
export const roundPathSchema = levelPathSchema.extend({ roundId: z.uuid() });
export type QuizPathDto = z.infer<typeof quizPathSchema>;
export type LevelPathDto = z.infer<typeof levelPathSchema>;
export type RoundPathDto = z.infer<typeof roundPathSchema>;

export const reorderSchema = z.strictObject({
  ids: z
    .array(z.uuid().toLowerCase())
    .refine((ids) => new Set(ids).size === ids.length, 'IDs must be unique'),
});
export type ReorderDto = z.infer<typeof reorderSchema>;
