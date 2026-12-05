import { mailEnvSchema } from './env.dto.js';

const config = {
  SMTP_URL: 'smtp://mailpit:1025',
  MAIL_FROM_NAME: 'Quiz Club',
  MAIL_FROM: 'team@example.test',
};

it('parses independent worker interval overrides as seconds', () => {
  expect(
    mailEnvSchema.parse({
      ...config,
      MAIL_REGULAR_QUEUE_INTERVAL_SECONDS: '2.5',
      MAIL_HIGH_PRIORITY_QUEUE_INTERVAL_SECONDS: '0.75',
    }),
  ).toMatchObject({
    MAIL_REGULAR_QUEUE_INTERVAL_SECONDS: 2.5,
    MAIL_HIGH_PRIORITY_QUEUE_INTERVAL_SECONDS: 0.75,
  });
  expect(
    mailEnvSchema.safeParse({
      ...config,
      MAIL_HIGH_PRIORITY_QUEUE_INTERVAL_SECONDS: '0.1',
    }).success,
  ).toBe(false);
});

it.each(['smtp:', 'smtp:///mail', 'https://mail.example.test'])(
  'rejects an unusable SMTP relay URL (%s)',
  (SMTP_URL) => {
    expect(mailEnvSchema.safeParse({ ...config, SMTP_URL }).success).toBe(
      false,
    );
  },
);
