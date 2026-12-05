import type { BetterAuthClientPlugin } from 'better-auth/client';
import type { OrganizationMemberSearchPlugin } from '#server';

/** Adds the typed organization.searchMembers query to a Better Auth client. */
export function organizationMemberSearchClient() {
  return {
    id: 'organization-member-search',
    $InferServerPlugin: {} as OrganizationMemberSearchPlugin<
      Record<string, unknown>
    >,
    pathMethods: { '/organization/search-members': 'GET' },
  } satisfies BetterAuthClientPlugin;
}
