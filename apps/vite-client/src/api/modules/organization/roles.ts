import { defaultAc, ownerAc } from 'better-auth/plugins/organization/access'

/**
 * Keep these permissions in sync with the server’s organization-access.ts.
 * The server independently enforces its copy.
 */
export const organizationRoles = {
  owner: defaultAc.newRole({ ...ownerAc.statements, team: [] }),
  admin: defaultAc.newRole({
    member: ['create', 'update', 'delete'],
    invitation: ['create', 'cancel'],
  }),
  member: defaultAc.newRole({}),
}

export const organizationRoleLabels = {
  owner: 'Owner',
  admin: 'Admin',
  member: 'Guest',
} as const satisfies Record<keyof typeof organizationRoles, string>

export function roleLabel(role: string) {
  return organizationRoleLabels[role as keyof typeof organizationRoleLabels] ?? role
}
