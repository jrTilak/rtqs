import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/api/query-keys'
import { router } from '@/router'
import { authClient } from '@/api/modules/auth/auth-client'
import { listOrganizationsQueryOptions } from './queries'

export function useCreateOrganization() {
  const client = useQueryClient()
  const queryKey = queryKeys.organization.list()
  return useMutation({
    mutationFn: async (
      input: Pick<Parameters<typeof authClient.organization.create>[0], 'name' | 'slug'>,
    ) => {
      const { data, error } = await authClient.organization.create(input)
      if (error) throw new Error(error.message || error.code)
      return data
    },
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey, refetchType: 'all' }),
        client.invalidateQueries({ queryKey: queryKeys.auth.session() }),
      ]),
  })
}

export function useSetActiveOrganization() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (
      input: Required<
        Pick<NonNullable<Parameters<typeof authClient.organization.setActive>[0]>, 'organizationId'>
      >,
    ) => {
      const { data, error } = await authClient.organization.setActive(input)
      if (error) throw new Error(error.message || error.code)
      return data
    },
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.auth.session() }),
  })
}

export function useUpdateOrganization() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (
      input: Required<
        Pick<Parameters<typeof authClient.organization.update>[0], 'organizationId'>
      > & {
        data: Pick<Parameters<typeof authClient.organization.update>[0]['data'], 'name' | 'slug'>
      },
    ) => {
      const { data, error } = await authClient.organization.update(input)
      if (error) throw new Error(error.message || error.code)
      return data
    },
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.organization.list() }),
  })
}

export function useDeleteOrganization() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (
      input: Pick<Parameters<typeof authClient.organization.delete>[0], 'organizationId'>,
    ) => {
      const { data, error } = await authClient.organization.delete(input)
      if (error) throw new Error(error.message || error.code)
      return data
    },
    onSuccess: async (_, { organizationId }) => {
      const listKey = listOrganizationsQueryOptions().queryKey
      await client.cancelQueries({ queryKey: listKey })
      client.setQueryData(listKey, (list) => list?.filter((org) => org.id !== organizationId))
      client.removeQueries({ queryKey: queryKeys.members.organization(organizationId) })
      client.removeQueries({ queryKey: queryKeys.organization.permissions(organizationId) })
      await router.navigate({ to: '/', replace: true })
      await Promise.all([
        client.invalidateQueries({ queryKey: listKey }),
        client.invalidateQueries({ queryKey: queryKeys.auth.session() }),
      ])
    },
  })
}
