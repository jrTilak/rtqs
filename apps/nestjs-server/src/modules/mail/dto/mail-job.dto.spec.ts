import { mailJobSchema } from './mail-job.dto.js';

it('requires a nonblank recipient while supporting named addresses and recipient lists', () => {
  const message = { subject: 'Invitation', text: 'Join us.' };
  const recipients = [
    'Quiz Team <team@example.test>',
    { name: 'Robin', address: 'robin@example.test' },
  ];
  expect(mailJobSchema.parse({ ...message, to: recipients }).to).toEqual(
    recipients,
  );
  expect(mailJobSchema.safeParse({ ...message, to: ['   '] }).success).toBe(
    false,
  );
});
