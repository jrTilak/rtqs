import type { DirectoryQuery } from '@/screens/members/search-schema'
import { authClient } from '@/api/modules/auth/auth-client'

export async function searchMembers(
  organizationId: Parameters<typeof authClient.organization.delete>[0]['organizationId'],
  query: DirectoryQuery,
  signal: AbortSignal,
) {
  const { data, error } = await authClient.organization.searchMembers({
    query: {
      organizationId,
      role: query.role || undefined,
      ...(query.search && {
        filterField: ['name', 'email'],
        filterOperator: 'icontains',
        filterValue: query.search,
      }),
      sortBy: query.sort === 'joined' ? 'createdAt' : query.sort,
      sortDirection: query.direction,
      limit: query.pageSize,
      page: query.page,
    },
    fetchOptions: { signal },
  })
  if (error) throw new Error(error.message || error.code)
  return data
}

export type InvitationId = Parameters<
  typeof authClient.organization.acceptInvitation
>[0]['invitationId']
export type Member = Awaited<ReturnType<typeof searchMembers>>['members'][number]
export type MemberRole = Extract<
  Parameters<typeof authClient.organization.inviteMember>[0]['role'],
  string
>
