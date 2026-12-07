import { Module } from '@nestjs/common';
import { MailModule } from '@/modules/mail/mail.module.js';
import {
  InvitationController,
  ParticipationController,
} from './invitation.controller.js';
import { InvitationService } from './invitation.service.js';

@Module({
  imports: [MailModule],
  controllers: [InvitationController, ParticipationController],
  providers: [InvitationService],
})
export class InvitationModule {}
