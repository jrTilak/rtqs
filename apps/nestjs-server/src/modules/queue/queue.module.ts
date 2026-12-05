import { Logger, Module } from '@nestjs/common';
import { PgBoss } from 'pg-boss';
import { EnvService } from '@/modules/env/env.service.js';
import { QueueFactory } from './queue.factory.js';

@Module({
  providers: [
    {
      provide: QueueFactory,
      inject: [EnvService],
      useFactory: async (env: EnvService) => {
        const boss = new PgBoss(env.get('DATABASE_URL'));
        const logger = new Logger(QueueFactory.name);
        boss.on('error', (error) => logger.error(error.message));
        await boss.start();
        return new QueueFactory(boss);
      },
    },
  ],
  exports: [QueueFactory],
})
export class QueueModule {}
