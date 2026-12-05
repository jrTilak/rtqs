import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { and, asc, count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import type { Database } from '@/modules/db/db.module.js';
import { member, user } from '@/modules/db/schema/index.js';
import type { MemberDirectoryQuery } from './dto/member-directory.dto.js';

@Injectable()
export class MembersService {
  constructor(@Inject(getDrizzleToken()) private readonly db: Database) {}

  list(
    organizationId: string,
    requesterId: string,
    query: MemberDirectoryQuery,
  ) {
    return this.db.transaction(
      async (tx) => {
        const inOrganization = eq(member.organizationId, organizationId);
        const [membership] = await tx
          .select({ id: member.id })
          .from(member)
          .where(and(inOrganization, eq(member.userId, requesterId)))
          .limit(1);
        if (!membership)
          throw new ForbiddenException(
            'You are not a member of this organization.',
          );

        const pattern = '%' + query.search.replace(/[\\%_]/g, '\\$&') + '%';
        const filter = and(
          inOrganization,
          query.role ? eq(member.role, query.role) : undefined,
          query.search
            ? or(ilike(user.name, pattern), ilike(user.email, pattern))
            : undefined,
        );
        const joinUser = eq(user.id, member.userId);
        const [{ total }] = await tx
          .select({ total: count() })
          .from(member)
          .innerJoin(user, joinUser)
          .where(filter);
        const page = Math.min(
          query.page,
          Math.max(1, Math.ceil(total / query.pageSize)),
        );
        const columns = {
          name: sql`lower(coalesce(nullif(${user.name}, ''), ${user.email}))`,
          email: sql`lower(${user.email})`,
          role: member.role,
          joined: member.createdAt,
        };
        const order = query.direction === 'asc' ? asc : desc;
        const members = await tx
          .select({
            id: member.id,
            organizationId: member.organizationId,
            role: member.role,
            createdAt: member.createdAt,
            user: { name: user.name, email: user.email },
          })
          .from(member)
          .innerJoin(user, joinUser)
          .where(filter)
          .orderBy(order(columns[query.sort]), asc(member.id))
          .limit(query.pageSize)
          .offset((page - 1) * query.pageSize);
        return { members, total, page };
      },
      { isolationLevel: 'repeatable read', accessMode: 'read only' },
    );
  }
}
