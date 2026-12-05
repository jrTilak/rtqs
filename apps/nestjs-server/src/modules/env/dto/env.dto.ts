import { mailEnvSchema } from '@/modules/mail/dto/env.dto.js';
import { z } from 'zod';
import { authEnvSchema } from '@/modules/auth/dto/env.dto.js';
import { dbEnvSchema } from '@/modules/db/dto/env.dto.js';

export const appEnvSchema = z.object().extend({
  ...dbEnvSchema.shape,
  ...authEnvSchema.shape,
  ...mailEnvSchema.shape,
  LOG_LEVEL: z
    .enum(['verbose', 'debug', 'log', 'warn', 'error', 'fatal'])
    .default('log')
    .meta({
      description:
        'Minimum NestJS log level. Debug and verbose include HTTP requests and queued job IDs.',
      example: 'log',
      required: false,
    }),
  APP_NAME: z.string().trim().min(1).default('RTQS').meta({
    description:
      'Application name used by authentication and in outgoing emails.',
    example: 'RTQS',
    required: false,
  }),
  SERVER_BASE_URL: z.url({ protocol: /^https?$/ }).meta({
    description: 'Public base URL of the NestJS server.',
    example: 'http://localhost:3000',
    required: true,
  }),
  PORT: z
    .string()
    .regex(/^\d+$/, 'Expected a numeric port')
    .pipe(z.coerce.number<string>().int().min(0).max(65535))
    .default(3000)
    .meta({
      description: 'Port the HTTP server listens on.',
      example: '8080',
      required: false,
    }),
});

export type AppEnvDto = z.infer<typeof appEnvSchema>;
