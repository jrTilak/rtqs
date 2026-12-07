import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  MemberHasPermission,
  Session,
  type UserSession,
} from '@thallesp/nestjs-better-auth';
import { ActiveOrganizationGuard } from '@/modules/organization/active-organization.guard.js';
import type { QuizScope } from '../quiz-hierarchy.js';
import {
  invitationPathSchema,
  invitationEmailsSchema,
  type InvitationEmailsDto,
} from './dto/invitation.dto.js';
import { InvitationService } from './invitation.service.js';

const quizRoute = 'api/organizations/:organizationId/quizzes/:quizId';
const levelRoute = quizRoute + '/levels/:levelId';
const invitationScopes = [
  quizRoute,
  levelRoute,
  levelRoute + '/rounds/:roundId',
];

@Controller(invitationScopes.map((scope) => scope + '/invitations'))
@UseGuards(ActiveOrganizationGuard)
@MemberHasPermission({ permissions: { quiz: ['invite'] } })
export class InvitationController {
  constructor(
    @Inject(InvitationService) private readonly _invitations: InvitationService,
  ) {}

  @Post()
  invite(
    @Param({ schema: invitationPathSchema }) path: QuizScope,
    @Body({ schema: invitationEmailsSchema }) input: InvitationEmailsDto,
  ) {
    return this._invitations.invite(path, input.emails);
  }

  @Get()
  list(@Param({ schema: invitationPathSchema }) path: QuizScope) {
    return this._invitations.list(path);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  revoke(
    @Param({ schema: invitationPathSchema }) path: QuizScope,
    @Body({ schema: invitationEmailsSchema }) input: InvitationEmailsDto,
  ) {
    return this._invitations.revoke(path, input.emails);
  }
}

@Controller(invitationScopes)
export class ParticipationController {
  constructor(
    @Inject(InvitationService) private readonly _invitations: InvitationService,
  ) {}

  @Get('participation')
  participation(
    @Param({ schema: invitationPathSchema }) path: QuizScope,
    @Session() session: UserSession,
  ) {
    return this._invitations.participation(path, session.user);
  }

  @Post('join')
  @HttpCode(HttpStatus.OK)
  join(
    @Param({ schema: invitationPathSchema }) path: QuizScope,
    @Session() session: UserSession,
  ) {
    return this._invitations.join(path, session.user);
  }
}
