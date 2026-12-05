import { useQuery } from '@tanstack/react-query'
import { api } from '@/api'
import { useState } from 'react'
import { Alert, Button } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { SignOutDialog } from '@/components/auth/sign-out-dialog'
import { roleLabel } from '@/api/modules/organization/roles'
import { AuthPanel } from '@/screens/auth/login/auth-panel'

export function InvitationScreen() {
  const { invitationId } = useParams({ from: '/_authenticated/invitation/org/$invitationId' })
  const invite = useQuery(api.members.getInvitationQueryOptions(invitationId))
  const accept = api.members.useAcceptInvitation()
  const [confirming, setConfirming] = useState(false)
  const navigate = useNavigate()
  return (
    <AuthPanel
      title={invite.data ? `Join ${invite.data.organizationName}` : 'Organization invitation'}
    >
      {invite.isError ? (
        <>
          <Alert mt="md" color="red">
            {invite.error.message}
          </Alert>
          {invite.error.cause === 'YOU_ARE_NOT_THE_RECIPIENT_OF_THE_INVITATION' && (
            <>
              <Button mt="md" variant="default" onClick={() => setConfirming(true)}>
                Sign in with a different email
              </Button>
              <SignOutDialog
                opened={confirming}
                onClose={() => setConfirming(false)}
                invitation={invitationId}
              />
            </>
          )}
        </>
      ) : invite.data ? (
        <>
          <p className="my-5 text-gray-600">
            {invite.data.inviterEmail} invited you to join as{' '}
            {roleLabel(invite.data.role ?? 'member')}.
          </p>
          <Button
            loading={accept.isPending}
            onClick={() =>
              accept.mutate({ invitationId }, {
                onSuccess: () => navigate({ to: '/members', replace: true }),
                onError: (error) => notifications.show({ color: 'red', message: error.message }),
              })
            }
          >
            Accept invitation
          </Button>
        </>
      ) : (
        <p className="mt-4" role="status">
          Loading invitation…
        </p>
      )}
      <Link to="/" className="mt-5 block text-sm text-brand hover:underline">
        Back to workspace
      </Link>
    </AuthPanel>
  )
}
