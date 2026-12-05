import { z } from 'zod';

export const mailEnvSchema = z.object({
  SMTP_URL: z.url({ protocol: /^smtps?$/ }).meta({
    description:
      'SMTP connection URL. Include credentials when the relay requires authentication.',
    example: 'smtp://127.0.0.1:1025',
    required: true,
  }),
  MAIL_FROM_NAME: z.string().trim().min(1).meta({
    description: 'Display name shown beside the sender email address.',
    example: 'RTQS',
    required: true,
  }),
  MAIL_FROM: z.email().meta({
    description: 'Sender email address for outgoing RTQS messages.',
    example: 'auth@rtqs.test',
    required: true,
  }),
});

export type MailEnvDto = z.infer<typeof mailEnvSchema>;
