import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/api/query-keys'
import { createOrganization, listOrganizations } from './lib'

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
    onSuccess: () => client.invalidateQueries({ queryKey }),
  })
}
