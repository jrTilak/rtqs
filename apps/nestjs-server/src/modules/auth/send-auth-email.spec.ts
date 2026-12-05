import { afterEach, expect, it, vi } from 'vitest';
import { sendAuthEmail } from './send-auth-email.js';

afterEach(() => vi.unstubAllGlobals());

it('addresses the message to the recipient and preserves its sign-in link', async () => {
  const fetch = vi.fn().mockResolvedValue(new Response('{}'));
  vi.stubGlobal('fetch', fetch);
  const link = 'http://localhost:3000/api/auth/magic-link/verify?token=example';
  await sendAuthEmail(
    'http://mailpit:8025',
    'dev@example.test',
    'Sign in',
    link,
  );
  expect(fetch).toHaveBeenCalledWith(
    new URL('http://mailpit:8025/api/v1/send'),
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        From: { Name: 'RTQS', Email: 'auth@rtqs.test' },
        To: [{ Email: 'dev@example.test' }],
        Subject: 'Sign in',
        Text: link,
      }),
    }),
  );
});

it('reports a rejected delivery to the caller', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(new Response(null, { status: 503 })),
  );
  await expect(
    sendAuthEmail(
      'http://mailpit:8025',
      'dev@example.test',
      'Invite',
      'Join RTQS',
    ),
  ).rejects.toThrow('HTTP 503');
});
