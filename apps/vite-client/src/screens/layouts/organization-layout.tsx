import { Button } from '@mantine/core'
import { useIsRestoring } from '@tanstack/react-query'
import { Navigate, Outlet, useLocation } from '@tanstack/react-router'
import { useSession } from '@/api/modules/auth/hooks'
import { useOrganizations } from '@/api/modules/organization/hooks'
import { WorkspaceLayout } from '@/screens/workspace/workspace-layout'
import { ActivateOrganization } from './activate-organization'

export function OrganizationLayout() {
  const restoring = useIsRestoring()
  const session = useSession()
  const organizations = useOrganizations()
  const pathname = useLocation({ select: (location) => location.pathname })

  if (!session.data) return null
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
  if (onboarding) return <Outlet />
  if (!organizations.data.some((org) => org.id === session.data?.activeOrganizationId)) {
    if (restoring || organizations.isFetching || session.isFetching) {
      return (
        <main className="p-6" role="status">
          Loading your organization…
        </main>
      )
    }
    return <ActivateOrganization id={organizations.data[0].id} />
  }
  return <WorkspaceLayout organizations={organizations.data} session={session.data} />
}
