import { defaultAc, ownerAc } from 'better-auth/plugins/organization/access';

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
 *   organization information, including its profile and member directory.
 *   The role grants no explicit permissions. Ordinary reads rely on membership.
 *   Sensitive administrative data is reserved for admins and owners.
 */
export const organizationAccess = {
  creatorRole: 'owner',
  roles: {
    owner: defaultAc.newRole({ ...ownerAc.statements, team: [] }),
    admin: defaultAc.newRole({
      member: ['create', 'update', 'delete'],
      invitation: ['create', 'cancel'],
    }),
    member: defaultAc.newRole({}),
  },
};
