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
  Put,
  UseGuards,
} from '@nestjs/common';
import { MemberHasPermission } from '@thallesp/nestjs-better-auth';
import { ActiveOrganizationGuard } from '@/modules/organization/active-organization.guard.js';
import {
  roundPathSchema,
  type RoundPathDto,
  reorderSchema,
  type ReorderDto,
} from '../dto/quiz-setup.dto.js';
import {
  createQuestionSchema,
  type CreateQuestionDto,
} from './dto/create-question.dto.js';
import {
  updateQuestionSchema,
  type UpdateQuestionDto,
} from './dto/update-question.dto.js';
import {
  createQuestionsSchema,
  type CreateQuestionsDto,
  updateQuestionsSchema,
  type UpdateQuestionsDto,
  deleteQuestionsSchema,
  type DeleteQuestionsDto,
} from './dto/bulk-questions.dto.js';
import { QuestionService } from './question.service.js';

@Controller(
  'api/organizations/:organizationId/quizzes/:quizId/levels/:levelId/rounds/:roundId/questions',
)
@UseGuards(ActiveOrganizationGuard)
@MemberHasPermission({ permissions: { quiz: ['update'] } })
export class QuestionController {
  constructor(
    @Inject(QuestionService) private readonly _questions: QuestionService,
  ) {}

  @Post()
  create(
    @Param({ schema: roundPathSchema }) path: RoundPathDto,
    @Body({ schema: createQuestionSchema }) input: CreateQuestionDto,
  ) {
    return this._questions.create(path, input);
  }

  @Get()
  @MemberHasPermission({ permissions: { quiz: ['read'] } })
  list(@Param({ schema: roundPathSchema }) path: RoundPathDto) {
    return this._questions.list(path);
  }

  @Put('order')
  @HttpCode(HttpStatus.NO_CONTENT)
  reorder(
    @Param({ schema: roundPathSchema }) path: RoundPathDto,
    @Body({ schema: reorderSchema }) input: ReorderDto,
  ) {
    return this._questions.reorder(path, input.ids);
  }

  @Post('bulk')
  createMany(
    @Param({ schema: roundPathSchema }) path: RoundPathDto,
    @Body({ schema: createQuestionsSchema }) input: CreateQuestionsDto,
  ) {
    return this._questions.createMany(path, input.questions);
  }

  @Patch('bulk')
  updateMany(
    @Param({ schema: roundPathSchema }) path: RoundPathDto,
    @Body({ schema: updateQuestionsSchema }) input: UpdateQuestionsDto,
  ) {
    return this._questions.updateMany(path, input.questions);
  }

  @Delete('bulk')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeMany(
    @Param({ schema: roundPathSchema }) path: RoundPathDto,
    @Body({ schema: deleteQuestionsSchema }) input: DeleteQuestionsDto,
  ) {
    return this._questions.removeMany(path, input.ids);
  }

  @Get(':id')
  @MemberHasPermission({ permissions: { quiz: ['read'] } })
  get(
    @Param({ schema: roundPathSchema }) path: RoundPathDto,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this._questions.get(path, id);
  }

  @Patch(':id')
  update(
    @Param({ schema: roundPathSchema }) path: RoundPathDto,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: updateQuestionSchema }) input: UpdateQuestionDto,
  ) {
    return this._questions.update(path, id, input);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param({ schema: roundPathSchema }) path: RoundPathDto,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this._questions.remove(path, id);
  }
}
