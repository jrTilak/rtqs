import { defaultAc, memberAc, ownerAc } from 'better-auth/plugins/organization/access'

export const organizationRoles = {
  owner: ownerAc,
  admin: defaultAc.newRole({
    member: ['create', 'update', 'delete'],
    invitation: ['create', 'cancel'],
    team: ['create', 'update', 'delete'],
  }),
  member: memberAc,
}

export const organizationRoleLabels = {
  owner: 'Owner',
  admin: 'Admin',
  member: 'Guest',
} as const satisfies Record<keyof typeof organizationRoles, string>
