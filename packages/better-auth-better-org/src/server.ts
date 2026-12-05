import type { BetterAuthPlugin } from 'better-auth';
import { createAuthEndpoint, sessionMiddleware } from 'better-auth/api';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { MemberSearch } from '#member-search';
import { querySchema } from '#query';
import type { MemberSearchTables } from '#tables';

export type { MemberSearchTables } from '#tables';

/**
 * Adds authenticated member search to Better Auth at `GET /organization/search-members`.
 *
 * @remarks
 * Only members of the selected organization can search its directory.
 * An explicit slug takes precedence over an organization ID. When neither is
 * provided, the endpoint uses the session's active organization.
 *
 * The endpoint accepts the pagination, sorting, and filter options from
 * `listMembers`. Supply one field or an array in `filterField` to match the
 * same operator and value against any selected field. The response contains
 * the requested page of members and the total match count before pagination.
 *
 * @example
 * Search for members whose name or email contains `alex` after registration.
 * ```ts
 * await auth.api.searchMembers({
 *   headers,
 *   query: { filterField: ['name', 'email'], filterOperator: 'contains', filterValue: 'alex' },
 * });
 * ```
 */
export class OrganizationMemberSearchPlugin<
  Schema extends Record<string, unknown>,
> implements BetterAuthPlugin {
  private readonly search: MemberSearch<Schema>;

  readonly id = 'organization-member-search';

  /** Better Auth routes requests for the member directory to this endpoint. */
  readonly endpoints = {
    searchMembers: createAuthEndpoint(
      '/organization/search-members',
      {
        method: 'GET',
        requireHeaders: true,
        use: [sessionMiddleware],
        query: querySchema.optional(),
      },
      async (ctx) => {
        const { session, user: requester } = ctx.context.session;
        const activeOrganizationId =
          'activeOrganizationId' in session &&
          typeof session.activeOrganizationId === 'string'
            ? session.activeOrganizationId
            : undefined;
        return ctx.json(
          await this.search.list(
            ctx.query ?? {},
            requester.id,
            activeOrganizationId,
          ),
        );
      },
    ),
  };

  /**
   * @param db - Drizzle connection to the database holding the Better Auth users and memberships.
   * @param tables - Organization, member, and user tables from the same database.
   */
  constructor(db: NodePgDatabase<Schema>, tables: MemberSearchTables) {
    this.search = new MemberSearch(db, tables);
  }
}
