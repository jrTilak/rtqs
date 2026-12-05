import { queryOptions } from '@tanstack/react-query'
import { queryKeys } from '@/api/query-keys'
import { authClient } from '@/api/modules/auth/auth-client'

export function listOrganizationsQueryOptions() {
  return queryOptions({
    queryKey: queryKeys.organization.list(),
    queryFn: async () => {
      const { data, error } = await authClient.organization.list()
      if (error) throw new Error(error.message || error.code)
      return data
    },
  })
}

export function hasPermissionQueryOptions(
  input: Parameters<typeof queryKeys.organization.hasPermission>[0],
) {
  return queryOptions({
    queryKey: queryKeys.organization.hasPermission(input),
    queryFn: async () => {
      const { data, error } = await authClient.organization.hasPermission(input)
      if (error) throw new Error(error.message || error.code)
      return data.success
    },
  })
}

export function checkSlugQueryOptions(
  slug: Parameters<typeof authClient.organization.checkSlug>[0]['slug'],
) {
  return queryOptions({
    queryKey: queryKeys.organization.checkSlug(slug),
    queryFn: async ({ signal }) => {
      const { data, error } = await authClient.organization.checkSlug({
        slug,
        fetchOptions: { signal },
      })
      if (error?.code === 'ORGANIZATION_SLUG_ALREADY_TAKEN') return false
      if (error) throw new Error(error.message || error.code)
      return data.status
    },
    retry: false,
  })
}
