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
  quizPathSchema,
  type QuizPathDto,
  reorderSchema,
  type ReorderDto,
} from '../dto/quiz-setup.dto.js';
import {
  createLevelSchema,
  type CreateLevelDto,
} from './dto/create-level.dto.js';
import {
  updateLevelSchema,
  type UpdateLevelDto,
} from './dto/update-level.dto.js';
import { LevelService } from './level.service.js';

@Controller('api/organizations/:organizationId/quizzes/:quizId/levels')
@UseGuards(ActiveOrganizationGuard)
@MemberHasPermission({ permissions: { quiz: ['update'] } })
export class LevelController {
  constructor(@Inject(LevelService) private readonly _levels: LevelService) {}

  @Post()
  create(
    @Param({ schema: quizPathSchema }) path: QuizPathDto,
    @Body({ schema: createLevelSchema }) input: CreateLevelDto,
  ) {
    return this._levels.create(path, input);
  }

  @Get()
  @MemberHasPermission({ permissions: { quiz: ['read'] } })
  list(@Param({ schema: quizPathSchema }) path: QuizPathDto) {
    return this._levels.list(path);
  }

  @Put('order')
  @HttpCode(HttpStatus.NO_CONTENT)
  reorder(
    @Param({ schema: quizPathSchema }) path: QuizPathDto,
    @Body({ schema: reorderSchema }) input: ReorderDto,
  ) {
    return this._levels.reorder(path, input.ids);
  }

  @Get(':id')
  @MemberHasPermission({ permissions: { quiz: ['read'] } })
  get(
    @Param({ schema: quizPathSchema }) path: QuizPathDto,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this._levels.get(path, id);
  }

  @Patch(':id')
  update(
    @Param({ schema: quizPathSchema }) path: QuizPathDto,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: updateLevelSchema }) input: UpdateLevelDto,
  ) {
    return this._levels.update(path, id, input);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param({ schema: quizPathSchema }) path: QuizPathDto,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this._levels.remove(path, id);
  }
}
