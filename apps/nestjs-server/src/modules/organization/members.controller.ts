import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { memberDirectoryQuery } from './dto/member-directory.dto.js';
import { MembersService } from './members.service.js';

@Controller('api/organizations/:id/members')
export class MembersController {
  constructor(private readonly members: MembersService) {}

  @Get()
  list(
    @Param('id') id: string,
    @Session() session: UserSession,
    @Query() query: unknown,
  ) {
    const parsed = memberDirectoryQuery.safeParse(query);
    if (!parsed.success)
      throw new BadRequestException('Invalid member directory query.');
    return this.members.list(id, session.user.id, parsed.data);
  }
}
