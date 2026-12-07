import { createAccessControl } from 'better-auth/plugins/access';
import {
  defaultStatements,
  ownerAc,
} from 'better-auth/plugins/organization/access';

const quizActions = ['create', 'read', 'update', 'delete', 'invite'] as const;
const ac = createAccessControl({ ...defaultStatements, quiz: quizActions });

/**
 * Intended access policy for actions and data within a single organization.
 * A user's membership determines their role independently in each organization.
 *
 * - **Owner** has full organization access. Only owners may edit the organization
 *   itself (including its name and slug), delete it, or grant or revoke ownership.
 *   The creator starts as an owner. Other members can become owners later.
 * - **Admin** manages day-to-day operations, including invitations and
 *   non-owner memberships. Admins may invite, promote, demote, or remove guests
 *   and admins. Changes to the organization itself and its owners are owner-only.
 * - **Guest** (stored as `member` in Better Auth) has read-only access to ordinary
 *   organization information, including its profile, member directory, and quizzes.
 *   Sensitive administrative data is reserved for admins and owners.
 */
export const organizationAccess = {
  ac,
  creatorRole: 'owner',
  roles: {
    owner: ac.newRole({ ...ownerAc.statements, team: [], quiz: quizActions }),
    admin: ac.newRole({
      member: ['create', 'update', 'delete'],
      invitation: ['create', 'cancel'],
      quiz: quizActions,
    }),
    member: ac.newRole({ quiz: ['read'] }),
  },
};
