import { Module } from '@nestjs/common';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { EnvService } from '@/modules/env/env.service.js';
import * as schema from './schema/index.js';

export type Database = NodePgDatabase<typeof schema>;

@Module({
  imports: [
    DrizzleModule.forRootAsync({
      inject: [EnvService],
      useFactory: (env: EnvService) => ({
        drizzle,
        connection: env.get('DATABASE_URL'),
        schema,
      }),
    }),
  ],
})
export class DbModule {}
