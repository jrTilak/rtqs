# @jrtilak/better-auth-better-org

A private workspace plugin that adds multi-field member search to Better Auth organizations. The server uses PostgreSQL through Drizzle. The browser client calls the same endpoint with typed query parameters and results.

## Server

Register the plugin alongside Better Auth’s organization plugin. Pass the Drizzle database connection and the application's existing tables.

```ts
import { OrganizationMemberSearchPlugin } from '@jrtilak/better-auth-better-org/server';
import { betterAuth } from 'better-auth';
import { organization } from 'better-auth/plugins';

const auth = betterAuth({
  // Use your existing Better Auth database configuration.
  plugins: [
    organization(),
    new OrganizationMemberSearchPlugin(db, {
      organization: schema.organization,
      member: schema.member,
      user: schema.user,
    }),
  ],
});
```

## Client

```ts
import { organizationMemberSearchClient } from '@jrtilak/better-auth-better-org/client';
import { createAuthClient } from 'better-auth/client';

const authClient = createAuthClient({
  plugins: [organizationMemberSearchClient()],
});

const { data, error } = await authClient.organization.searchMembers({
  query: {
    filterField: ['name', 'email'],
    filterOperator: 'contains',
    filterValue: 'alex',
    sortBy: 'name',
    sortDirection: 'asc',
    limit: 20,
    offset: 0,
  },
});
```

The example returns organization members whose name or email contains `alex`. The `contains` operator is case-sensitive. Use `icontains` for case-insensitive directory searches. Both match punctuation, including `%` and `_`. Each result includes its membership fields and the user’s ID, name, email, and image. The result’s `total` counts all matches before pagination.

## Search API

`GET /api/auth/organization/search-members` requires a signed-in member. The organization is selected by `organizationSlug`, then `organizationId`, then the session’s active organization, in that order.

| Option | Accepted values |
| --- | --- |
| `filterField` | One field or an array of fields. Use `id`, `organizationId`, `userId`, `role`, `createdAt`, `name`, or `email`. Any selected field may match. |
| `filterOperator` | `eq` (default), `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `not_in`, `contains`, `icontains`, `starts_with`, or `ends_with`. |
| `filterValue` | A shared comparison value. Use `in` or `not_in` for a list of values. |
| `role` | An exact membership role, applied together with the field filter. |
| `page` | One-based page number. Takes precedence over `offset` and clamps to the last available page. |
| `sortBy`, `sortDirection` | Any searchable field, with `asc` or `desc`. Name and email sort case-insensitively. An empty name sorts by email. Defaults to membership ID ascending. |
| `limit`, `offset` | Page size and number of matches to skip. Defaults to 100 and 0. |

With raw HTTP, repeat the query parameter for each field, as in `filterField=name&filterField=email`. From server code, call `auth.api.searchMembers({ headers, query })` with the request’s session headers.

## Development

The package exports TypeScript source directly for the workspace’s Node.js 26 runtime and Vite. Run the package tests and type check from the workspace root.

```sh
pnpm --filter @jrtilak/better-auth-better-org test
pnpm --filter @jrtilak/better-auth-better-org typecheck
```

To exercise the client and server together against disposable PostgreSQL, run the integration test from the workspace root with Docker available.

```sh
(cd apps/nestjs-server && bash test/run-e2e.sh test/organization-member-search.e2e-spec.ts)
```
