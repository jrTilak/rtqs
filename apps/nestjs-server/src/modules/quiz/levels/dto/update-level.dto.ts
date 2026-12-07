import type { z } from 'zod';
import { createLevelSchema } from './create-level.dto.js';

export const updateLevelSchema = createLevelSchema
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    'Provide at least one level field',
  );

export type UpdateLevelDto = z.infer<typeof updateLevelSchema>;
