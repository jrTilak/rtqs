import { Module } from '@nestjs/common';
import { QueueModule } from '@/modules/queue/queue.module.js';
import { MailService } from './mail.service.js';
import { MailTemplateService } from './mail-template.service.js';

@Module({
  imports: [QueueModule],
  providers: [MailService, MailTemplateService],
  exports: [MailService, MailTemplateService],
})
export class MailModule {}
