import { createAccessControl } from 'better-auth/plugins/access'
import { defaultStatements, ownerAc } from 'better-auth/plugins/organization/access'

/**
 * Keep these permissions in sync with the server’s organization-access.ts.
 * The server independently enforces its copy.
 */
const quizActions = ['create', 'read', 'update', 'delete', 'invite'] as const
export const organizationAc = createAccessControl({ ...defaultStatements, quiz: quizActions })

export const organizationRoles = {
  owner: organizationAc.newRole({ ...ownerAc.statements, team: [], quiz: quizActions }),
  admin: organizationAc.newRole({
    member: ['create', 'update', 'delete'],
    invitation: ['create', 'cancel'],
    quiz: quizActions,
  }),
  member: organizationAc.newRole({ quiz: ['read'] }),
}

export const organizationRoleLabels = {
  owner: 'Owner',
  admin: 'Admin',
  member: 'Guest',
} as const satisfies Record<keyof typeof organizationRoles, string>

export function roleLabel(role: string) {
  return organizationRoleLabels[role as keyof typeof organizationRoleLabels] ?? role
}
