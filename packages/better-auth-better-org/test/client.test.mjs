import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAuthClient } from 'better-auth/client';
import { organizationMemberSearchClient } from '@jrtilak/better-auth-better-org/client';

await test('sends multi-field filters as repeated GET parameters and returns the server page', async () => {
  const page = { members: [], total: 12 };
  let request;
  const client = createAuthClient({
    baseURL: 'https://quiz.example.test',
    plugins: [organizationMemberSearchClient()],
    fetchOptions: {
      customFetchImpl: (input, init) => {
        request = new Request(input, init);
        return Promise.resolve(Response.json(page));
      },
    },
  });

  const result = await client.organization.searchMembers({
    query: {
      filterField: ['name', 'email'],
      filterOperator: 'contains',
      filterValue: 'a+b@example.test',
      offset: 12,
    },
  });

  assert.deepEqual(result.data, page);
  assert.equal(request.method, 'GET');
  const url = new URL(request.url);
  assert.equal(url.pathname, '/api/auth/organization/search-members');
  assert.deepEqual(url.searchParams.getAll('filterField'), ['name', 'email']);
  assert.equal(url.searchParams.get('filterValue'), 'a+b@example.test');
  assert.equal(url.searchParams.get('offset'), '12');
});
