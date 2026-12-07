import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host.js';
import { Test } from '@nestjs/testing';
import { AuthService, MemberHasPermission } from '@thallesp/nestjs-better-auth';
import { ActiveOrganizationGuard } from './active-organization.guard.js';

@MemberHasPermission({ permissions: { quiz: ['read'] } })
class QuizEndpoints {
  @MemberHasPermission({ permissions: { quiz: ['update'] } })
  update(this: void) {}
}

it('authorizes the URL organization even when the active organization changes between checks', async () => {
  const hasPermission = vi.fn(async ({ body }) => {
    // The member can edit in the newly active organization only.
    return {
      success: (body.organizationId ?? 'newly-active') === 'newly-active',
    };
  });
  const fixture = await Test.createTestingModule({
    providers: [
      ActiveOrganizationGuard,
      { provide: AuthService, useValue: { api: { hasPermission } } },
    ],
  }).compile();
  try {
    const context = new ExecutionContextHost(
      [
        {
          params: { organizationId: 'requested' },
          session: { session: { activeOrganizationId: 'requested' } },
          headers: { cookie: 'session=test' },
        },
      ],
      QuizEndpoints,
      QuizEndpoints.prototype.update,
    );
    expect(
      await fixture.get(ActiveOrganizationGuard).canActivate(context),
    ).toBe(false);
    expect(hasPermission).toHaveBeenCalledExactlyOnceWith({
      body: { organizationId: 'requested', permissions: { quiz: ['update'] } },
      headers: expect.any(Headers),
    });
  } finally {
    await fixture.close();
  }
});
