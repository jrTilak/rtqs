import { Module } from '@nestjs/common';
import { QueueModule } from '@/modules/queue/queue.module.js';
import { MailService } from './mail.service.js';

@Module({
  imports: [QueueModule],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
