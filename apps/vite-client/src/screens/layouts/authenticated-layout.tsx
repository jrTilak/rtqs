import { api } from '@/api'
import { useIsRestoring, useQuery } from '@tanstack/react-query'
import { Navigate, Outlet, useRouterState } from '@tanstack/react-router'

export function AuthenticatedLayout() {
  const returnTo = useRouterState({ select: (state) => (state.resolvedLocation ?? state.location).href })
  const restoring = useIsRestoring()
  const session = useQuery(api.auth.getSessionQueryOptions())

  if (!session.data) {
    if (restoring || session.isPending || session.isFetching) {
      return (
        <main className="p-6" role="status">
          Checking your session…
        </main>
      )
    }
    return (
      <Navigate
        to="/auth/login"
        search={{
          after: returnTo === '/' ? undefined : returnTo,
          error: session.isError ? 'session_unavailable' : undefined,
        }}
        replace
      />
    )
  }

  return <Outlet />
}
