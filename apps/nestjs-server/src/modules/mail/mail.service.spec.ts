import { ConfigService } from '@nestjs/config';
import { EnvService } from '@/modules/env/env.service.js';
import nodemailer from 'nodemailer';
import { MailService } from './mail.service.js';

const sendMail = vi.hoisted(() => vi.fn());
vi.mock('nodemailer', () => ({
  default: { createTransport: vi.fn(() => ({ sendMail })) },
}));

function createMailService() {
  const env = new EnvService(
    new ConfigService({
      SMTP_URL: 'smtp://mailpit:1025',
      MAIL_FROM_NAME: 'Quiz Team',
      MAIL_FROM: 'sender@example.test',
    }),
  );
  return new MailService(env);
}

const message = {
  to: 'recipient@example.test',
  subject: 'Invite',
  text: 'Join the quiz',
};

it('submits through the configured relay and sender', async () => {
  const mail = createMailService();
  expect(nodemailer.createTransport).toHaveBeenCalledWith(
    'smtp://mailpit:1025',
    {
      from: { name: 'Quiz Team', address: 'sender@example.test' },
    },
  );
  sendMail.mockResolvedValueOnce({ accepted: [message.to], rejected: [] });
  await expect(mail.send(message)).resolves.toBe(true);
  expect(sendMail).toHaveBeenCalledWith(message);
});

it('propagates the SMTP error', async () => {
  const error = new Error('SMTP failure');
  sendMail.mockRejectedValueOnce(error);
  await expect(createMailService().send(message)).rejects.toBe(error);
});

it('passes multiple recipients to Nodemailer and accepts partial success', async () => {
  const to = ['first@example.test', 'second@example.test'];
  sendMail.mockResolvedValueOnce({ accepted: [to[0]], rejected: [to[1]] });
  await expect(createMailService().send({ ...message, to })).resolves.toBe(true);
  expect(sendMail).toHaveBeenLastCalledWith({ ...message, to });
});
