import { Button } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useParams } from '@tanstack/react-router'
import { api } from '@/api'
import { AuthPanel } from '@/screens/auth/login/auth-panel'
import { InvitationDetails } from './invitation-details'

export function InvitationScreen() {
  const { data: session, isPending } = useQuery(api.auth.getSessionQueryOptions())
  const returnTo = useLocation({ select: (location) => location.href })

  const { invitationId } = useParams({ from: '/invitation/org/$invitationId' })

  if (session) return <InvitationDetails key={invitationId + ':' + session.user.id} invitationId={invitationId} />

  return (
    <AuthPanel title="You’re invited to join an organization">
      {!isPending && (
        <>
          <p className="mt-4 mb-6 leading-relaxed text-gray-600">
            Sign in with the email address that received this invitation to see more details.
          </p>
          <Button
            size="md"
            renderRoot={(props) => <Link {...props} to="/auth/login" search={{ after: returnTo }} />}
          >
            Sign in
          </Button>
        </>
      )}
    </AuthPanel>
  )
}
