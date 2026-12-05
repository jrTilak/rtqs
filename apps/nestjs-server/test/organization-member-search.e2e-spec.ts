import { randomUUID } from 'node:crypto';
import { betterAuth } from 'better-auth';
import { createAuthClient } from 'better-auth/client';
import { organizationMemberSearchClient } from '@jrtilak/better-auth-better-org/client';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { organization, testUtils } from 'better-auth/plugins';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '@/modules/db/schema/index.js';
import { OrganizationMemberSearchPlugin } from '@jrtilak/better-auth-better-org/server';

async function createFixture(db: ReturnType<typeof createDatabase>) {
  const baseURL = 'http://localhost:3000';
  const auth = betterAuth({
    baseURL,
    database: drizzleAdapter(db, { provider: 'pg', schema }),
    plugins: [
      organization(),
      new OrganizationMemberSearchPlugin(db, schema),
      testUtils(),
    ],
  });
  const { test } = await auth.$context;
  const id = randomUUID();
  const owner = await test.saveUser(
    test.createUser({
      name: 'match_50%\\ owner',
      email: 'owner-' + id + '@example.test',
    }),
  );
  const guest = await test.saveUser(
    test.createUser({
      name: 'Zeta Guest',
      email: 'match-' + id + '@example.test',
    }),
  );
  const outsider = await test.saveUser(
    test.createUser({
      name: 'match outsider',
      email: 'outside-' + id + '@example.test',
    }),
  );
  const headers = await test.getAuthHeaders({ userId: owner.id });
  const org = await auth.api.createOrganization({
    headers,
    body: { name: 'Directory', slug: id },
  });
  const outsiderHeaders = await test.getAuthHeaders({
    userId: outsider.id,
  });
  const otherOrg = await auth.api.createOrganization({
    headers: outsiderHeaders,
    body: { name: 'Other', slug: 'other-' + id },
  });
  if (!org || !otherOrg)
    throw new Error('Expected both test organizations to be created.');
  await db.insert(schema.member).values({
    id: randomUUID(),
    organizationId: org.id,
    userId: guest.id,
    role: 'member',
    createdAt: new Date(),
  });

  const client = createAuthClient({
    baseURL,
    plugins: [organizationMemberSearchClient()],
    fetchOptions: {
      headers,
      customFetchImpl: (input, init) => auth.handler(new Request(input, init)),
    },
  });
  return { auth, baseURL, client, guest, headers, org, otherOrg, owner, test };
}

function createDatabase() {
  return drizzle(process.env.DATABASE_URL!, { schema });
}

describe.runIf(process.env.RUN_DB_TESTS === '1')(
  'organization member search',
  () => {
    let db: ReturnType<typeof createDatabase>;
    let fixture: Awaited<ReturnType<typeof createFixture>>;

    beforeAll(async () => {
      db = createDatabase();
      fixture = await createFixture(db);
    });

    afterAll(async () => {
      await db.$client.end();
    });

    it('matches any selected field and counts results before pagination', async () => {
      const { client, guest, owner } = fixture;
      const page = async (offset: number) => {
        const { data, error } = await client.organization.searchMembers({
          query: {
            filterField: ['name', 'email'],
            filterOperator: 'contains',
            filterValue: 'match',
            sortBy: 'role',
            sortDirection: 'asc',
            limit: 1,
            offset,
          },
        });
        expect(error).toBeNull();
        return data;
      };
      expect(await page(0)).toMatchObject({
        total: 2,
        members: [{ userId: guest.id, user: { email: guest.email } }],
      });
      expect(await page(1)).toMatchObject({
        total: 2,
        members: [{ userId: owner.id }],
      });
      expect(await page(2)).toEqual({ total: 2, members: [] });
    });

    it('combines the directory role filter with a case-insensitive name or email search', async () => {
      const { client, org, guest } = fixture;
      const result = await client.organization.searchMembers({
        query: {
          organizationId: org.id,
          role: 'member',
          filterField: ['name', 'email'],
          filterOperator: 'icontains',
          filterValue: 'MATCH',
          sortBy: 'createdAt',
          sortDirection: 'desc',
          page: 9,
          limit: 10,
        },
      });
      expect(result.data).toMatchObject({
        total: 1,
        members: [{ userId: guest.id }],
      });
    });

    it('clamps stale directory pages after sorting names case-insensitively', async () => {
      const { client, guest } = fixture;
      const result = await client.organization.searchMembers({
        query: { page: 20, limit: 1, sortBy: 'name', sortDirection: 'asc' },
      });
      expect(result.data).toMatchObject({
        total: 2,
        members: [{ userId: guest.id }],
      });
    });

    it.each(['contains', 'starts_with', 'ends_with'] as const)(
      'treats SQL pattern characters literally for %s',
      async (filterOperator) => {
        const { client, owner } = fixture;
        const values = {
          contains: '%',
          starts_with: 'match_',
          ends_with: String.raw`%\ owner`,
        };
        const result = await client.organization.searchMembers({
          query: {
            filterOperator,
            filterField: 'name',
            filterValue: values[filterOperator],
          },
        });
        expect(result.data?.members.map((member) => member.userId)).toEqual([
          owner.id,
        ]);
        const missing = await client.organization.searchMembers({
          query: { filterOperator, filterField: 'name', filterValue: '__' },
        });
        expect(missing.data).toEqual({ members: [], total: 0 });
      },
    );

    it('requires a session and checks membership in the organization selected by slug', async () => {
      const { client, otherOrg, org, auth, baseURL } = fixture;
      const forbidden = await client.organization.searchMembers({
        query: { organizationId: org.id, organizationSlug: otherOrg.slug },
      });
      expect(forbidden.error?.status).toBe(403);
      const url = new URL('/api/auth/organization/search-members', baseURL);
      expect((await auth.handler(new Request(url))).status).toBe(401);
    });

    it('rejects missing and unknown organizations', async () => {
      const { auth, test, owner, client } = fixture;
      const headers = await test.getAuthHeaders({ userId: owner.id });
      await expect(auth.api.searchMembers({ headers })).rejects.toMatchObject({
        body: { code: 'NO_ACTIVE_ORGANIZATION' },
      });
      const result = await client.organization.searchMembers({
        query: { organizationSlug: randomUUID() },
      });
      expect(result.error).toMatchObject({
        status: 400,
        code: 'ORGANIZATION_NOT_FOUND',
      });
    });

    it('rejects invalid filter values with a client error', async () => {
      const { client } = fixture;
      type Query = NonNullable<
        NonNullable<
          Parameters<typeof client.organization.searchMembers>[0]
        >['query']
      >;
      const cases: Query[] = [
        { filterField: 'role' },
        { filterField: 'name', filterValue: ['one', 'two'] },
        { filterField: 'createdAt', filterValue: 'invalid-date' },
      ];
      for (const query of cases) {
        const result = await client.organization.searchMembers({ query });
        expect(result.error?.status).toBe(400);
      }
    });

    it('returns the built-in listMembers shape when filtering a single field', async () => {
      const { org, headers, auth } = fixture;
      const query = {
        organizationSlug: org.slug,
        filterField: 'role',
        filterOperator: 'in',
        filterValue: ['owner', 'member'],
        sortBy: 'role',
      } as const;
      const options = {
        headers,
        query: { ...query, filterValue: [...query.filterValue] },
      };
      expect(await auth.api.searchMembers(options)).toEqual(
        await auth.api.listMembers(options),
      );
    });
  },
);
