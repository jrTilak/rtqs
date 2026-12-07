import type { z } from 'zod';
import { createRoundSchema } from './create-round.dto.js';

export const updateRoundSchema = createRoundSchema
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    'Provide at least one round field',
  );

export type UpdateRoundDto = z.infer<typeof updateRoundSchema>;
