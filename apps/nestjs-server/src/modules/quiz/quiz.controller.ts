import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { MemberHasPermission } from '@thallesp/nestjs-better-auth';
import { ActiveOrganizationGuard } from '@/modules/organization/active-organization.guard.js';
import { createQuizSchema, type CreateQuizDto } from './dto/create-quiz.dto.js';
import { updateQuizSchema, type UpdateQuizDto } from './dto/update-quiz.dto.js';
import { QuizService } from './quiz.service.js';

@Controller('api/organizations/:organizationId/quizzes')
@UseGuards(ActiveOrganizationGuard)
export class QuizController {
  constructor(@Inject(QuizService) private readonly _quizzes: QuizService) {}

  @Post()
  @MemberHasPermission({ permissions: { quiz: ['create'] } })
  create(
    @Param('organizationId') organizationId: string,
    @Body({ schema: createQuizSchema }) input: CreateQuizDto,
  ) {
    return this._quizzes.create(organizationId, input);
  }

  @Get()
  @MemberHasPermission({ permissions: { quiz: ['read'] } })
  list(@Param('organizationId') organizationId: string) {
    return this._quizzes.list(organizationId);
  }

  @Get(':quizId')
  @MemberHasPermission({ permissions: { quiz: ['read'] } })
  get(
    @Param('organizationId') organizationId: string,
    @Param('quizId', ParseUUIDPipe) quizId: string,
  ) {
    return this._quizzes.get(organizationId, quizId);
  }

  @Patch(':quizId')
  @MemberHasPermission({ permissions: { quiz: ['update'] } })
  update(
    @Param('organizationId') organizationId: string,
    @Param('quizId', ParseUUIDPipe) quizId: string,
    @Body({ schema: updateQuizSchema }) input: UpdateQuizDto,
  ) {
    return this._quizzes.update(organizationId, quizId, input);
  }

  @Delete(':quizId')
  @MemberHasPermission({ permissions: { quiz: ['delete'] } })
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('organizationId') organizationId: string,
    @Param('quizId', ParseUUIDPipe) quizId: string,
  ) {
    return this._quizzes.remove(organizationId, quizId);
  }
}
