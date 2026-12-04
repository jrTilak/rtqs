import { useIsRestoring } from '@tanstack/react-query'
import { Navigate, Outlet } from '@tanstack/react-router'
import { useSession } from '@/api/modules/auth/hooks'

export function AuthenticatedLayout() {
  const restoring = useIsRestoring()
  const session = useSession()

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
        search={session.isError ? { error: 'session_unavailable' } : {}}
        replace
      />
    )
  }

  return <Outlet />
}
