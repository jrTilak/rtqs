import { createQuizSchema } from './create-quiz.dto.js';

it('trims quiz details and allows a title without a description', () => {
  expect(createQuizSchema.parse({ title: '  Final  ' })).toEqual({
    title: 'Final',
  });
  expect(
    createQuizSchema.parse({ title: 'Final', description: '  Teams  ' })
      .description,
  ).toBe('Teams');
});

it('enforces the title and description length limits', () => {
  const title = 'a'.repeat(200);
  const description = 'b'.repeat(5000);
  expect(createQuizSchema.safeParse({ title, description }).success).toBe(true);
  for (const input of [
    { description },
    { title: title + 'a' },
    { title, description: description + 'b' },
  ]) {
    expect(createQuizSchema.safeParse(input).success).toBe(false);
  }
});
