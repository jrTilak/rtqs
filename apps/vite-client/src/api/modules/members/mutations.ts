import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/api/query-keys'
import { authClient } from '@/api/modules/auth/auth-client'
import { searchMembers } from './lib'

export function useInviteMember() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (
      input: Pick<
        Parameters<typeof authClient.organization.inviteMember>[0],
        'email' | 'role' | 'resend'
      > &
        Pick<Parameters<typeof authClient.organization.delete>[0], 'organizationId'>,
    ) => {
      const { data, error } = await authClient.organization.inviteMember(input)
      if (error) throw new Error(error.message || error.code)
      return data
    },
    onSettled: (_, __, { organizationId: id }) =>
      client.invalidateQueries({ queryKey: queryKeys.members.invitations(id) }),
  })
}

export function useCancelInvitation(id: Parameters<typeof searchMembers>[0]) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (
      input: Pick<Parameters<typeof authClient.organization.cancelInvitation>[0], 'invitationId'>,
    ) => {
      const { data, error } = await authClient.organization.cancelInvitation(input)
      if (error) throw new Error(error.message || error.code)
      return data
    },
    onSuccess: (_, { invitationId }) =>
      Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.members.invitations(id) }),
        client.invalidateQueries({ queryKey: queryKeys.members.invitation(invitationId) }),
      ]),
  })
}

export function useUpdateMemberRole() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (
      input: Pick<
        Parameters<typeof authClient.organization.updateMemberRole>[0],
        'memberId' | 'role'
      > &
        Pick<Parameters<typeof authClient.organization.delete>[0], 'organizationId'>,
    ) => {
      const { data, error } = await authClient.organization.updateMemberRole(input)
      if (error) throw new Error(error.message || error.code)
      return data
    },
    onSuccess: (_, { organizationId: id }) =>
      client.invalidateQueries({ queryKey: queryKeys.members.pages(id) }),
  })
}

export function useRemoveMember() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (
      input: Pick<Parameters<typeof authClient.organization.removeMember>[0], 'memberIdOrEmail'> &
        Pick<Parameters<typeof authClient.organization.delete>[0], 'organizationId'>,
    ) => {
      const { data, error } = await authClient.organization.removeMember(input)
      if (error) throw new Error(error.message || error.code)
      return data
    },
    onSuccess: (_, { organizationId: id }) =>
      client.invalidateQueries({ queryKey: queryKeys.members.pages(id) }),
  })
}

export function useAcceptInvitation() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (
      input: Pick<Parameters<typeof authClient.organization.acceptInvitation>[0], 'invitationId'>,
    ) => {
      const { data, error } = await authClient.organization.acceptInvitation(input)
      if (error) throw new Error(error.message || error.code)
      return data
    },
    onSuccess: async ({ invitation: { organizationId } }, { invitationId }) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.members.userInvitations() }),
        client.invalidateQueries({ queryKey: queryKeys.organization.list(), refetchType: 'all' }),
        client.invalidateQueries({ queryKey: queryKeys.auth.session() }),
        client.invalidateQueries({ queryKey: queryKeys.members.organization(organizationId) }),
        client.invalidateQueries({
          queryKey: queryKeys.members.invitation(invitationId),
          refetchType: 'none',
        }),
      ])
    },
  })
}

export function useRejectInvitation() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (
      input: Pick<Parameters<typeof authClient.organization.rejectInvitation>[0], 'invitationId'>,
    ) => {
      const { data, error } = await authClient.organization.rejectInvitation(input)
      if (error) throw new Error(error.message || error.code)
      return data
    },
    onSuccess: (_, { invitationId }) =>
      Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.members.userInvitations() }),
        client.invalidateQueries({
          queryKey: queryKeys.members.invitation(invitationId),
          refetchType: 'none',
        }),
      ]),
  })
}
