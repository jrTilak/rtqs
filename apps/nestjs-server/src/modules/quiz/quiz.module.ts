import { Module } from '@nestjs/common';
import { QuizController } from './quiz.controller.js';
import { QuizService } from './quiz.service.js';
import { LevelModule } from './levels/level.module.js';
import { RoundModule } from './rounds/round.module.js';
import { QuestionModule } from './questions/question.module.js';
import { InvitationModule } from './invitations/invitation.module.js';

@Module({
  imports: [LevelModule, RoundModule, QuestionModule, InvitationModule],
  controllers: [QuizController],
  providers: [QuizService],
})
export class QuizModule {}
