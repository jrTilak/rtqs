import { updateQuizSchema } from './update-quiz.dto.js';

it('accepts a single editable field and lets editors clear the description', () => {
  expect(updateQuizSchema.parse({ title: '  New title  ' })).toEqual({
    title: 'New title',
  });
  expect(updateQuizSchema.parse({ description: null })).toEqual({
    description: null,
  });
});

it('requires an editable field and rejects server-managed properties', () => {
  for (const input of [
    {},
    { title: null },
    { title: 'Quiz', status: 'draft' },
    { organizationId: 'other' },
  ]) {
    expect(updateQuizSchema.safeParse(input).success).toBe(false);
  }
});
