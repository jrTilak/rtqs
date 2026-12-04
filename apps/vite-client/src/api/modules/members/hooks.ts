import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/api/query-keys'
import * as api from './lib'

export function useMemberRole(id: string) {
  return useQuery({
    queryKey: queryKeys.members.role(id),
    queryFn: () => api.getMemberRole(id),
    enabled: Boolean(id),
  })
}

export function useMembers(id: string, query: api.DirectoryQuery) {
  return useQuery({
    queryKey: queryKeys.members.page(id, query),
    queryFn: ({ signal }) => api.listMembers(id, query, signal),
  })
}

export function useInvitations(id: string) {
  return useQuery({
    queryKey: queryKeys.members.invitations(id),
    queryFn: () => api.listInvitations(id),
  })
}

export function useInviteMember(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({
      email,
      role,
      resend,
    }: {
      email: string
      role: api.MemberRole
      resend?: boolean
    }) => api.inviteMember(id, email, role, resend),
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.members.invitations(id) }),
  })
}

export function useCancelInvitation(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: api.cancelInvitation,
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.members.invitations(id) }),
  })
}

export function useUpdateMemberRole(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ memberId, role }: { memberId: string; role: api.MemberRole }) =>
      api.updateMemberRole(id, memberId, role),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.members.pages(id) }),
  })
}

export function useRemoveMember(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (memberId: string) => api.removeMember(id, memberId),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.members.pages(id) }),
  })
}

export function useInvitation(id: string) {
  return useQuery({
    queryKey: queryKeys.members.invitation(id),
    queryFn: () => api.getInvitation(id),
    retry: false,
  })
}

export function useAcceptInvitation() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: api.acceptInvitation,
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.organization.list(), refetchType: 'all' }),
        client.invalidateQueries({ queryKey: queryKeys.auth.session() }),
      ])
    },
  })
}
