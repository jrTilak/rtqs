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
  levelPathSchema,
  type LevelPathDto,
  reorderSchema,
  type ReorderDto,
} from '../dto/quiz-setup.dto.js';
import {
  createRoundSchema,
  type CreateRoundDto,
} from './dto/create-round.dto.js';
import {
  updateRoundSchema,
  type UpdateRoundDto,
} from './dto/update-round.dto.js';
import { RoundService } from './round.service.js';

@Controller(
  'api/organizations/:organizationId/quizzes/:quizId/levels/:levelId/rounds',
)
@UseGuards(ActiveOrganizationGuard)
@MemberHasPermission({ permissions: { quiz: ['update'] } })
export class RoundController {
  constructor(@Inject(RoundService) private readonly _rounds: RoundService) {}

  @Post()
  create(
    @Param({ schema: levelPathSchema }) path: LevelPathDto,
    @Body({ schema: createRoundSchema }) input: CreateRoundDto,
  ) {
    return this._rounds.create(path, input);
  }

  @Get()
  @MemberHasPermission({ permissions: { quiz: ['read'] } })
  list(@Param({ schema: levelPathSchema }) path: LevelPathDto) {
    return this._rounds.list(path);
  }

  @Put('order')
  @HttpCode(HttpStatus.NO_CONTENT)
  reorder(
    @Param({ schema: levelPathSchema }) path: LevelPathDto,
    @Body({ schema: reorderSchema }) input: ReorderDto,
  ) {
    return this._rounds.reorder(path, input.ids);
  }

  @Get(':id')
  @MemberHasPermission({ permissions: { quiz: ['read'] } })
  get(
    @Param({ schema: levelPathSchema }) path: LevelPathDto,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this._rounds.get(path, id);
  }

  @Patch(':id')
  update(
    @Param({ schema: levelPathSchema }) path: LevelPathDto,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: updateRoundSchema }) input: UpdateRoundDto,
  ) {
    return this._rounds.update(path, id, input);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param({ schema: levelPathSchema }) path: LevelPathDto,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this._rounds.remove(path, id);
  }
}
