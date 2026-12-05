import { z } from 'zod';

const recipient = z.union([
  z.string().trim().min(1),
  z.strictObject({ name: z.string(), address: z.email() }),
]);

export const mailJobSchema = z.strictObject({
  to: z.union([recipient, z.array(recipient).min(1)]),
  subject: z.string(),
  text: z.string(),
});

export type MailJobDto = z.infer<typeof mailJobSchema>;
