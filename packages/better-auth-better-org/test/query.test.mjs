import assert from 'node:assert/strict';
import { test } from 'node:test';
import { querySchema } from '#query';

await test('accepts one or several fields and parses HTTP pagination', () => {
  const query = {
    filterField: ['name', 'email'],
    filterValue: 'alex',
    limit: '25',
    offset: '0',
  };
  assert.deepEqual(querySchema.parse(query), {
    ...query,
    limit: 25,
    offset: 0,
  });
  assert.equal(
    querySchema.parse({ filterField: 'role', filterValue: 'owner' })
      .filterField,
    'role',
  );
});

await test('rejects unknown fields, operators, sort directions and invalid page boundaries', () => {
  for (const query of [
    { filterField: [] },
    { filterField: ['name', 'password'] },
    { sortBy: 'password' },
    { filterOperator: 'between' },
    { sortDirection: 'down' },
    { limit: '-1' },
    { offset: 1.5 },
    { limit: '25px' },
  ]) {
    assert.equal(
      querySchema.safeParse(query).success,
      false,
      JSON.stringify(query),
    );
  }
});
