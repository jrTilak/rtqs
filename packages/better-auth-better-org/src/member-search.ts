import { APIError } from 'better-auth/api';
import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  ilike,
  inArray,
  like,
  lt,
  lte,
  ne,
  notInArray,
  or,
  sql,
} from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { MemberSearchQuery } from '#query';
import type { MemberSearchTables } from '#tables';

export class MemberSearch<Schema extends Record<string, unknown>> {
  private readonly db: NodePgDatabase<Schema>;
  private readonly tables: MemberSearchTables;
  private readonly columns;

  constructor(db: NodePgDatabase<Schema>, tables: MemberSearchTables) {
    this.db = db;
    this.tables = tables;
    const { member, user } = tables;
    this.columns = {
      id: member.id,
      organizationId: member.organizationId,
      userId: member.userId,
      role: member.role,
      createdAt: member.createdAt,
      name: user.name,
      email: user.email,
    };
  }

  /** Checks membership and returns the requested page and total from one database snapshot. */
  list(
    query: MemberSearchQuery,
    requesterId: string,
    activeOrganizationId: string | undefined,
  ) {
    const { member, organization, user } = this.tables;
    const { name, email, ...memberColumns } = this.columns;
    return this.db.transaction(
      async (tx) => {
        let organizationId = query.organizationId || activeOrganizationId;
        if (query.organizationSlug) {
          const [found] = await tx
            .select({ id: organization.id })
            .from(organization)
            .where(eq(organization.slug, query.organizationSlug))
            .limit(1);
          if (!found)
            throw new APIError('BAD_REQUEST', {
              code: 'ORGANIZATION_NOT_FOUND',
              message: 'Organization not found',
            });
          organizationId = found.id;
        }
        if (!organizationId)
          throw new APIError('BAD_REQUEST', {
            code: 'NO_ACTIVE_ORGANIZATION',
            message: 'No active organization',
          });
        const scope = eq(member.organizationId, organizationId);
        const [membership] = await tx
          .select({ id: member.id })
          .from(member)
          .where(and(scope, eq(member.userId, requesterId)))
          .limit(1);
        if (!membership)
          throw new APIError('FORBIDDEN', {
            code: 'YOU_ARE_NOT_A_MEMBER_OF_THIS_ORGANIZATION',
            message: 'You are not a member of this organization',
          });

        const where = and(
          scope,
          query.role ? eq(member.role, query.role) : undefined,
          this._memberFilter(query),
        );
        const join = eq(member.userId, user.id);
        const [{ total }] = await tx
          .select({ total: count() })
          .from(member)
          .innerJoin(user, join)
          .where(where);
        const order = query.sortDirection === 'desc' ? desc : asc;
        const limit = query.limit || 100;
        const offset =
          query.page === undefined
            ? (query.offset ?? 0)
            : (Math.min(query.page, Math.max(1, Math.ceil(total / limit))) -
                1) *
              limit;
        const sortColumns = {
          ...this.columns,
          name: sql`lower(coalesce(nullif(${name}, ''), ${email}))`,
          email: sql`lower(${email})`,
        };
        const members = await tx
          .select({
            ...memberColumns,
            user: {
              id: user.id,
              name,
              email,
              image: user.image,
            },
          })
          .from(member)
          .innerJoin(user, join)
          .where(where)
          .orderBy(order(sortColumns[query.sortBy ?? 'id']), asc(member.id))
          .limit(limit)
          .offset(offset);
        return { members, total };
      },
      { isolationLevel: 'repeatable read', accessMode: 'read only' },
    );
  }

  private _memberFilter({
    filterField,
    filterOperator = 'eq',
    filterValue,
  }: MemberSearchQuery) {
    if (!filterField) return;
    if (filterValue === undefined)
      throw new APIError('BAD_REQUEST', {
        message: 'Provide a filterValue with filterField.',
      });

    const fields = Array.isArray(filterField) ? filterField : [filterField];
    return or(
      ...fields.map((key) => {
        const column = sql`${this.columns[key]}`;
        const comparable = (value: string | number | boolean) => {
          if (key !== 'createdAt') return String(value);
          const date = new Date(value.toString());
          if (Number.isNaN(date.getTime()))
            throw new APIError('BAD_REQUEST', {
              message: 'Expected a date for createdAt.',
            });
          return date.toISOString();
        };
        if (filterOperator === 'in' || filterOperator === 'not_in') {
          // A single repeated query parameter arrives as a scalar over HTTP.
          const values = (
            Array.isArray(filterValue) ? filterValue : [filterValue]
          ).map(comparable);
          return filterOperator === 'in'
            ? inArray(column, values)
            : notInArray(column, values);
        }
        if (Array.isArray(filterValue))
          throw new APIError('BAD_REQUEST', {
            message: 'Use in or not_in for a list of values.',
          });
        if (
          filterOperator === 'contains' ||
          filterOperator === 'icontains' ||
          filterOperator === 'starts_with' ||
          filterOperator === 'ends_with'
        ) {
          const prefix = filterOperator === 'starts_with' ? '' : '%';
          const suffix = filterOperator === 'ends_with' ? '' : '%';
          const literal = String(filterValue).replace(/[\\%_]/g, '\\$&');
          const match = filterOperator === 'icontains' ? ilike : like;
          return match(sql`${column}::text`, prefix + literal + suffix);
        }
        return { eq, ne, gt, gte, lt, lte }[filterOperator](
          column,
          comparable(filterValue),
        );
      }),
    );
  }
}
