import { z } from 'zod'
import { authClient } from '@/api/modules/auth/auth-client'
import { organizationRoleLabels } from '@/api/modules/organization/roles'

export type MemberRole = keyof typeof organizationRoleLabels
export type MemberSort = 'name' | 'email' | 'role' | 'joined'
export type DirectoryQuery = {
  search: string
  role: MemberRole | ''
  sort: MemberSort
  direction: 'asc' | 'desc'
  page: number
  pageSize: number
}

const directoryResponse = z.object({
  members: z.array(
    z.object({
      id: z.string(),
      organizationId: z.string(),
      role: z.string(),
      createdAt: z.iso.datetime(),
      user: z.object({ name: z.string(), email: z.string() }),
    }),
  ),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
})

export function roleLabel(role: string) {
  return organizationRoleLabels[role as MemberRole] ?? role
}

export async function listMembers(
  organizationId: string,
  query: DirectoryQuery,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({
    sort: query.sort,
    direction: query.direction,
    page: String(query.page),
    pageSize: String(query.pageSize),
  })
  if (query.search) params.set('search', query.search)
  if (query.role) params.set('role', query.role)
  const response = await fetch(
    `/api/organizations/${encodeURIComponent(organizationId)}/members?${params}`,
    { signal },
  )
  if (!response.ok) throw new Error('Couldn’t load members.')
  return directoryResponse.parse(await response.json())
}

export type Member = Awaited<ReturnType<typeof listMembers>>['members'][number]

export async function getMemberRole(organizationId: string) {
  const { data, error } = await authClient.organization.getActiveMemberRole({
    query: { organizationId },
  })
  if (error) throw new Error(error.message || 'Couldn’t load your role.')
  return data.role
}

export async function listInvitations(organizationId: string) {
  const { data, error } = await authClient.organization.listInvitations({
    query: { organizationId },
  })
  if (error) throw new Error(error.message || 'Couldn’t load invitations.')
  return data.filter(
    (invite) => invite.status === 'pending' && new Date(invite.expiresAt).getTime() > Date.now(),
  )
}

export async function inviteMember(
  organizationId: string,
  email: string,
  role: MemberRole,
  resend = false,
) {
  const { error } = await authClient.organization.inviteMember({
    organizationId,
    email,
    role,
    resend,
  })
  if (error)
    throw new Error(error.message || 'Couldn’t send the invitation.', { cause: error.code })
}

export async function cancelInvitation(invitationId: string) {
  const { error } = await authClient.organization.cancelInvitation({ invitationId })
  if (error) throw new Error(error.message || 'Couldn’t cancel the invitation.')
}

export async function updateMemberRole(organizationId: string, memberId: string, role: MemberRole) {
  const { error } = await authClient.organization.updateMemberRole({
    organizationId,
    memberId,
    role,
  })
  if (error) throw new Error(error.message || 'Couldn’t update the role.')
}

export async function removeMember(organizationId: string, memberId: string) {
  const { error } = await authClient.organization.removeMember({
    organizationId,
    memberIdOrEmail: memberId,
  })
  if (error) throw new Error(error.message || 'Couldn’t remove the member.')
}

export async function getInvitation(id: string) {
  const { data, error } = await authClient.organization.getInvitation({ query: { id } })
  if (error)
    throw new Error(error.message || 'Couldn’t open this invitation.', { cause: error.code })
  return data
}

export async function acceptInvitation(invitationId: string) {
  const { error } = await authClient.organization.acceptInvitation({ invitationId })
  if (error) throw new Error(error.message || 'Couldn’t accept the invitation.')
}
