import { z } from 'zod';

export const authEnvSchema = z.object({
  CLIENT_BASE_URL: z
    .url({ protocol: /^https?$/ })
    .optional()
    .meta({
      description:
        'Public client URL for invitation links. Defaults to the server URL.',
      example: 'http://localhost:5173',
      required: false,
    }),
  MAILPIT_URL: z
    .url({ protocol: /^https?$/ })
    .optional()
    .meta({
      description: 'Local Mailpit inbox URL for development email delivery.',
      example: 'http://localhost:8025',
      required: false,
    }),
  BETTER_AUTH_SECRET: z.string().min(32).meta({
    description:
      'Random session secret (generate with openssl rand -base64 32).',
    example: '',
    required: true,
  }),
});
