import { useIsRestoring } from '@tanstack/react-query'
import { Navigate, Outlet, useParams } from '@tanstack/react-router'
import { useSession } from '@/api/modules/auth/hooks'

export function AuthenticatedLayout() {
  const restoring = useIsRestoring()
  const session = useSession()
  const { invitationId } = useParams({ strict: false })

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
          error: session.isError ? 'session_unavailable' : undefined,
          invitation: invitationId,
        }}
        replace
      />
    )
  }

  return <Outlet />
}
