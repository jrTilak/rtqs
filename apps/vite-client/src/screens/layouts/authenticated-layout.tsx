import { useIsRestoring } from '@tanstack/react-query'
import { Navigate, Outlet, useLocation } from '@tanstack/react-router'
import { Button } from '@mantine/core'
import { useSession } from '@/api/modules/auth/hooks'
import { useOrganizations } from '@/api/modules/organization/hooks'

export function AuthenticatedLayout() {
  const restoring = useIsRestoring()
  const session = useSession()
  const pathname = useLocation({ select: (location) => location.pathname })
  const organizations = useOrganizations(!!session.data)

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

  if (organizations.data === undefined) {
    if (organizations.isError) {
      return (
        <main className="mx-auto max-w-md p-6">
          <p role="alert">We couldn’t load your organizations.</p>
          <Button mt="md" onClick={() => void organizations.refetch()}>
            Try again
          </Button>
        </main>
      )
    }
    return (
      <main className="p-6" role="status">
        Loading your organization…
      </main>
    )
  }

  const onboarding = pathname.replace(/\/$/, '') === '/onboarding'
  if (organizations.data.length === 0 && !onboarding) return <Navigate to="/onboarding" replace />
  if (organizations.data.length > 0 && onboarding) return <Navigate to="/" replace />
  return <Outlet />
}
