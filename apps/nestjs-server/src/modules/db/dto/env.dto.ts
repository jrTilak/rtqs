import { z } from 'zod';

export const dbEnvSchema = z.object({
  DATABASE_URL: z
    .url({ protocol: /^postgres(?:ql)?$/ })
    .regex(/^postgres(?:ql)?:\/\//, 'Expected a PostgreSQL connection URL')
    .meta({
      description: 'PostgreSQL connection string used by Drizzle.',
      example: 'postgresql://rtqs:rtqs_dev@127.0.0.1:5432/rtqs',
      required: true,
    }),
});

export type DbEnvDto = z.infer<typeof dbEnvSchema>;
