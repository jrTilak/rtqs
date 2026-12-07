import { api } from '@/api'
import { Button } from '@mantine/core'
import { useIsRestoring, useQuery } from '@tanstack/react-query'
import { Navigate } from '@tanstack/react-router'
import { WorkspaceLayout } from '@/screens/workspace/workspace-layout'
import { ActivateOrganization } from './activate-organization'

export function OrganizationLayout() {
  const restoring = useIsRestoring()
  const session = useQuery(api.auth.getSessionQueryOptions())
  const organizations = useQuery(api.organization.listOrganizationsQueryOptions())

  if (!session.data) return null
  if (!organizations.data?.length) {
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
    if (organizations.isSuccess && !organizations.isFetching && !restoring) {
      return <Navigate to="/onboarding" replace />
    }
    return (
      <main className="p-6" role="status">
        Loading your organization…
      </main>
    )
  }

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
      userImage={session.data.user.image}
      userLabel={session.data.user.name || session.data.user.email || 'Your account'}
    />
  )
}
