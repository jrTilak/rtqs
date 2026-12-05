import { MailTemplateService } from './mail-template.service.js';

const templates = new MailTemplateService();

it('renders the sign-in subject and body for delivery', () => {
  const url = 'https://example.test/verify?token=abc';
  const { subject, text } = templates.renderMessage('magic-link', {
    appName: 'Quiz Club',
    url,
  });
  expect(subject).toBe('Your Quiz Club sign-in link');
  expect(text).toContain(url);
  expect(text).toContain('The Quiz Club team');
});

it('inserts invitation values literally without reinterpreting them as placeholders', () => {
  const organizationName = 'Team {{url}} & $&';
  const url = 'https://example.test/invitation/org/abc';
  const { subject, text } = templates.renderMessage('organization-invitation', {
    appName: 'Quiz Club',
    organizationName,
    url,
  });
  expect(subject).toBe(`Invitation to join ${organizationName} on Quiz Club`);
  expect(text).toContain(`join ${organizationName} on Quiz Club`);
  expect(text).toContain(url);
});
