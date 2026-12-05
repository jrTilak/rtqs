export async function sendAuthEmail(
  mailpitUrl: string | undefined,
  to: string,
  subject: string,
  text: string,
): Promise<void> {
  if (!mailpitUrl) {
    console.log(`${subject} for ${to}: ${text}`);
    return;
  }

  const response = await fetch(new URL('/api/v1/send', mailpitUrl), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      From: { Name: 'RTQS', Email: 'auth@rtqs.test' },
      To: [{ Email: to }],
      Subject: subject,
      Text: text,
    }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    throw new Error(`Mailpit rejected the email (HTTP ${response.status})`);
  }
}
