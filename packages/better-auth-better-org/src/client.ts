import type { BetterAuthClientPlugin } from 'better-auth/client';
import type { BetterOrgPlugin } from '#server';

/** Adds the typed organization.searchMembers query to a Better Auth client. */
export function betterOrgClient() {
  return {
    id: 'better-org',
    $InferServerPlugin: {} as BetterOrgPlugin<Record<string, unknown>>,
    pathMethods: { '/organization/search-members': 'GET' },
  } satisfies BetterAuthClientPlugin;
}
