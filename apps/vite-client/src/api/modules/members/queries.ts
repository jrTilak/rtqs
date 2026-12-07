import { queryOptions } from '@tanstack/react-query'
import { queryKeys } from '@/api/query-keys'
import { authClient } from '@/api/modules/auth/auth-client'
import type { DirectoryQuery } from '@/screens/members/search-schema'
import { searchMembers, type InvitationId } from './lib'

export function getActiveMemberRoleQueryOptions(id: Parameters<typeof searchMembers>[0]) {
  return queryOptions({
    queryKey: queryKeys.members.role(id),
    queryFn: async () => {
      const { data, error } = await authClient.organization.getActiveMemberRole({
        query: { organizationId: id },
      })
      if (error) throw new Error(error.message || error.code)
      return data
    },
    enabled: Boolean(id),
  })
}

export function searchMembersQueryOptions(
  id: Parameters<typeof searchMembers>[0],
  query: DirectoryQuery,
) {
  return queryOptions({
    queryKey: queryKeys.members.page(id, query),
    queryFn: ({ signal }) => searchMembers(id, query, signal),
  })
}

export function listInvitationsQueryOptions(id: Parameters<typeof searchMembers>[0]) {
  return queryOptions({
    queryKey: queryKeys.members.invitations(id),
    queryFn: async () => {
      const { data, error } = await authClient.organization.listInvitations({
        query: { organizationId: id },
      })
      if (error) throw new Error(error.message || error.code)
      return data
    },
    select: (invitations) =>
      invitations.filter(
        (invite) =>
          invite.status === 'pending' && new Date(invite.expiresAt).getTime() > Date.now(),
      ),
  })
}

export function getInvitationQueryOptions(id: InvitationId) {
  return queryOptions({
    queryKey: queryKeys.members.invitation(id),
    queryFn: async () => {
      const { data, error } = await authClient.organization.getInvitation({ query: { id } })
      if (error) throw new Error(error.message || error.code, { cause: error.code })
      return data
    },
    retry: false,
  })
}

export function listUserInvitationsQueryOptions() {
  return queryOptions({
    queryKey: queryKeys.members.userInvitations(),
    queryFn: async ({ signal }) => {
      const { data, error } = await authClient.organization.listUserInvitations({
        fetchOptions: { signal },
      })
      if (error) throw new Error(error.message || error.code)
      return data
    },
    select: (invitations) =>
      invitations.filter((invite) => invite.status === 'pending' && new Date(invite.expiresAt).getTime() > Date.now()),
  })
}
