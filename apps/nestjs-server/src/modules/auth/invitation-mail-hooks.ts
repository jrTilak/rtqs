import { MailQueueName } from '@/modules/mail/const.js';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import type { Database } from '@/modules/db/db.module.js';
import { organization } from '@/modules/db/schema/index.js';
import type { EnvService } from '@/modules/env/env.service.js';
import type { MailService } from '@/modules/mail/mail.service.js';

const invitation = z.object({
  id: z.string(),
  email: z.string(),
  organizationId: z.string(),
});

export function invitationMailHooks(
  db: Database,
  env: EnvService,
  mail: MailService,
) {
  return {
    // Better Auth catches sendInvitationEmail failures. Await enqueueing here so the
    // client can show an error for either a new invitation or a resend.
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== '/organization/invite-member') return;
      const result = invitation.safeParse(ctx.context.returned);
      if (!result.success) return;
      const { id, email, organizationId } = result.data;
      const [org] = await db
        .select({ name: organization.name })
        .from(organization)
        .where(eq(organization.id, organizationId));
      if (!org)
        throw new APIError('NOT_FOUND', { message: 'Organization not found.' });
      const url = new URL(
        '/invitations/' + encodeURIComponent(id),
        env.get('CLIENT_BASE_URL') ?? env.get('SERVER_BASE_URL'),
      );
      try {
        await mail.send(
          {
            to: email,
            subject: 'Invitation to ' + org.name,
            text: `You've been invited to join ${org.name}. Open your invitation:\n\n${url}`,
          },
          { queue: MailQueueName.Regular },
        );
      } catch {
        throw new APIError('BAD_GATEWAY', {
          message:
            'Couldn’t queue the invitation. Try resending it from pending invitations.',
        });
      }
    }),
  };
}
