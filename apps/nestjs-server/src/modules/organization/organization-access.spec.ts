import { expect, it } from 'vitest';
import { betterAuth } from 'better-auth';
import { memoryAdapter } from 'better-auth/adapters/memory';
import { organization, testUtils } from 'better-auth/plugins';
import { organizationAccess } from './organization-access.js';

it('creates an owner and enforces the invited role after acceptance', async () => {
  const auth = betterAuth({
    baseURL: 'http://localhost:3000',
    secret: 'test-only-organization-role-check-secret',
    database: memoryAdapter({
      user: [],
      session: [],
      organization: [],
      member: [],
      invitation: [],
    }),
    plugins: [organization(organizationAccess), testUtils()],
  });
  const { test } = await auth.$context;
  async function actor(email: string) {
    const user = await test.saveUser(
      test.createUser({ email, emailVerified: true }),
    );
    const headers = await test.getAuthHeaders({ userId: user.id });
    return { user, headers };
  }
  const owner = await actor('owner@example.test');
  const admin = await actor('admin@example.test');
  const guest = await actor('guest@example.test');
  const org = await auth.api.createOrganization({
    headers: owner.headers,
    body: { name: 'Quiz', slug: 'quiz' },
  });
  if (!org) throw new Error('Missing organization');
  const organizationId = org.id;
  const invite = (
    headers: Headers,
    email: string,
    role: 'owner' | 'admin' | 'member',
  ) =>
    auth.api.createInvitation({
      headers,
      body: { email, role, organizationId },
    });
  const update = (headers: Headers) =>
    auth.api.updateOrganization({
      headers,
      body: { organizationId, data: { name: 'Updated' } },
    });
  expect(org.members[0]).toMatchObject({
    userId: owner.user.id,
    role: 'owner',
  });
  const adminInvite = await invite(owner.headers, admin.user.email, 'admin');
  const acceptedAdmin = await auth.api.acceptInvitation({
    headers: admin.headers,
    body: { invitationId: adminInvite.id },
  });
  const guestInvite = await invite(admin.headers, guest.user.email, 'member');
  const accepted = await auth.api.acceptInvitation({
    headers: guest.headers,
    body: { invitationId: guestInvite.id },
  });
  expect(accepted.member.role).toBe('member');
  expect(
    await auth.api.listOrganizations({ headers: guest.headers }),
  ).toHaveLength(1);
  await expect(update(admin.headers)).rejects.toMatchObject({
    statusCode: 403,
  });
  await expect(
    auth.api.deleteOrganization({
      headers: admin.headers,
      body: { organizationId },
    }),
  ).rejects.toMatchObject({ statusCode: 403 });
  await expect(
    invite(admin.headers, 'other@example.test', 'owner'),
  ).rejects.toMatchObject({ statusCode: 403 });
  await expect(
    invite(guest.headers, 'other@example.test', 'member'),
  ).rejects.toMatchObject({ statusCode: 403 });
  await expect(update(guest.headers)).rejects.toMatchObject({
    statusCode: 403,
  });
  for (const headers of [admin.headers, guest.headers]) {
    for (const memberId of [acceptedAdmin.member.id, accepted.member.id]) {
      await expect(
        auth.api.updateMemberRole({
          headers,
          body: { organizationId, memberId, role: 'owner' },
        }),
      ).rejects.toMatchObject({ statusCode: 403 });
    }
  }
  await auth.api.updateMemberRole({
    headers: owner.headers,
    body: { organizationId, memberId: accepted.member.id, role: 'owner' },
  });
  expect(await update(guest.headers)).toMatchObject({ name: 'Updated' });
});
