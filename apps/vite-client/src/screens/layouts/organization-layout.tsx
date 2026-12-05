import { api } from '@/api'
import { Button } from '@mantine/core'
import { useIsRestoring, useQuery } from '@tanstack/react-query'
import { Navigate, Outlet, useLocation } from '@tanstack/react-router'
import { WorkspaceLayout } from '@/screens/workspace/workspace-layout'
import { ActivateOrganization } from './activate-organization'

export function OrganizationLayout() {
  const restoring = useIsRestoring()
  const session = useQuery(api.auth.getSessionQueryOptions())
  const organizations = useQuery(api.organization.listOrganizationsQueryOptions())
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
  if (!organizations.data.some((org) => org.id === session.data?.session.activeOrganizationId)) {
    if (restoring || organizations.isFetching || session.isFetching) {
      return (
        <main className="p-6" role="status">
          Loading your organization…
        </main>
      )
    }
    return <ActivateOrganization id={organizations.data[0].id} />
  }
  return (
    <WorkspaceLayout
      organizations={organizations.data}
      activeOrganizationId={session.data.session.activeOrganizationId}
      userLabel={session.data.user.name || session.data.user.email || 'Your account'}
    />
  )
}
