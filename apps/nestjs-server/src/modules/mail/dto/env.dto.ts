import { z } from 'zod';

const queueIntervalSeconds = z
  .string()
  .regex(/^\d+(\.\d+)?$/)
  .pipe(z.coerce.number<string>().min(0.5).max(86400));

export const mailEnvSchema = z.object({
  SMTP_URL: z.url({ protocol: /^smtps?$/, hostname: /.+/ }).meta({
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
    description: 'Sender email address for outgoing messages.',
    example: 'auth@rtqs.test',
    required: true,
  }),
  MAIL_REGULAR_QUEUE_INTERVAL_SECONDS: queueIntervalSeconds.default(1).meta({
    description:
      'Seconds between polls for one regular email per server instance (0.5 to 86400).',
    example: '1',
    required: false,
  }),
  MAIL_HIGH_PRIORITY_QUEUE_INTERVAL_SECONDS: queueIntervalSeconds
    .default(0.5)
    .meta({
      description:
        'Seconds between polls for one high-priority email per server instance (0.5 to 86400).',
      example: '0.5',
      required: false,
    }),
});

export type MailEnvDto = z.infer<typeof mailEnvSchema>;
