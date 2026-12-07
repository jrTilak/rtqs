import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { EnvModule } from '@/modules/env/env.module.js';
import { DbModule } from '@/modules/db/db.module.js';
import { AuthModule } from '@/modules/auth/auth.module.js';
import { MailModule } from '@/modules/mail/mail.module.js';
import { QuizModule } from '@/modules/quiz/quiz.module.js';

@Module({
  imports: [EnvModule, DbModule, AuthModule, MailModule, QuizModule],
  providers: [{ provide: APP_PIPE, useClass: StandardSchemaValidationPipe }],
})
export class AppModule {}
