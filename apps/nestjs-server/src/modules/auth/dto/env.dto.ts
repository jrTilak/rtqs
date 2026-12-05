import { z } from 'zod';

export const authEnvSchema = z.object({
  WEB_CLIENT_BASE_URL: z.url({ protocol: /^https?$/ }).meta({
    description: 'Public client URL',
    example: 'http://localhost:5173',
    required: true,
  }),
  BETTER_AUTH_SECRET: z.string().min(32).meta({
    description:
      'Random session secret (generate with openssl rand -base64 32).',
    example: '',
    required: true,
  }),
});
