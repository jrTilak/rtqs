import { z } from 'zod';
import {
  levelPathSchema,
  quizPathSchema,
  roundPathSchema,
} from '../../dto/quiz-setup.dto.js';

export const invitationPathSchema = z.union([
  roundPathSchema.strict(),
  levelPathSchema.strict(),
  quizPathSchema.strict(),
]);
export const invitationEmailsSchema = z.strictObject({
  emails: z
    .array(z.string().trim().toLowerCase().pipe(z.email()))
    .min(1)
    .max(100)
    .transform((emails) => [...new Set(emails)]),
});
export type InvitationEmailsDto = z.infer<typeof invitationEmailsSchema>;
