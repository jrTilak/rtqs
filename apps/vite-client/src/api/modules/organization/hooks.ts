import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/api/query-keys'
import {
  canUpdateOrganization,
  createOrganization,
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
