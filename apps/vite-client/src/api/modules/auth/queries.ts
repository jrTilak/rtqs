import { queryOptions } from '@tanstack/react-query'
import { queryKeys } from '@/api/query-keys'
import { clearSessionQueries } from '@/api/query-client'
import { authClient } from './auth-client'

export function getSessionQueryOptions() {
  return queryOptions({
    queryKey: queryKeys.auth.session(),
    queryFn: async ({ client, queryKey }) => {
      const { data, error } = await authClient.getSession()
      if (error) throw new Error(error.message || error.code)
      const previous = client.getQueryData<{
        session: Pick<NonNullable<typeof data>['session'], 'id'>
      } | null>(queryKey)
      if (previous !== undefined && previous?.session.id !== data?.session.id) {
        await clearSessionQueries(client)
        window.location.reload()
      }
      if (!data) return data
      /** Keep the session token out of the persisted cache. */
      const { token: _token, ...session } = data.session
      return { ...data, session }
    },
    select: (session) =>
      session && new Date(session.session.expiresAt).getTime() > Date.now() ? session : null,
  })
}
