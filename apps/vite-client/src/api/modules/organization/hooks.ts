import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { router } from '@/router'
import { queryKeys } from '@/api/query-keys'
import {
  canUpdateOrganization,
  createOrganization,
  deleteOrganization,
  listOrganizations,
  switchOrganization,
  updateOrganization,
} from './lib'

export function useOrganizations(enabled = true) {
  return useQuery({
    queryKey: queryKeys.organization.list(),
    queryFn: listOrganizations,
    enabled,
  })
}

export function useCreateOrganization() {
  const client = useQueryClient()
  const queryKey = queryKeys.organization.list()
  return useMutation({
    mutationFn: createOrganization,
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey }),
        client.invalidateQueries({ queryKey: queryKeys.auth.session() }),
      ]),
  })
}

export function useSwitchOrganization() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: switchOrganization,
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.auth.session() }),
  })
}

export function useCanUpdateOrganization(id: string) {
  return useQuery({
    queryKey: queryKeys.organization.canUpdate(id),
    queryFn: () => canUpdateOrganization(id),
  })
}

export function useUpdateOrganization() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: updateOrganization,
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.organization.list() }),
  })
}

export function useDeleteOrganization() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: deleteOrganization,
    onSuccess: async (_, id) => {
      const listKey = queryKeys.organization.list()
      await client.cancelQueries({ queryKey: listKey })
      client.setQueryData<Awaited<ReturnType<typeof listOrganizations>>>(listKey, (list) =>
        list?.filter((org) => org.id !== id),
      )
      client.removeQueries({ queryKey: queryKeys.members.organization(id) })
      client.removeQueries({ queryKey: queryKeys.organization.canUpdate(id) })
      client.removeQueries({ queryKey: queryKeys.connections.gmail(id) })
      await router.navigate({ to: '/', replace: true })
      await Promise.all([
        client.invalidateQueries({ queryKey: listKey }),
        client.invalidateQueries({ queryKey: queryKeys.auth.session() }),
      ])
    },
  })
}
