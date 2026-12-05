import { useState } from 'react'
import { Button } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { api } from '@/api'
import type { InvitationId } from '@/api/modules/members/lib'
import { AuthPanel } from '@/screens/auth/login/auth-panel'
import { P } from '@/components/ui/p'
import { MemberRoleBadge } from '@/screens/members/member-role-badge'
import { InvitationConfirmationDialog } from './invitation-confirmation-dialog'

export function InvitationDetails({ invitationId }: { invitationId: InvitationId }) {
  const invitation = useQuery({
    ...api.members.getInvitationQueryOptions(invitationId),
    refetchOnMount: 'always',
  })
  const accept = api.members.useAcceptInvitation()
  const decline = api.members.useRejectInvitation()
  const navigate = useNavigate()
  const [action, setAction] = useState<'accept' | 'decline' | null>(null)
  const busy = accept.isPending || decline.isPending

  function confirm() {
    if (!action || busy) return
    const onError = (error: Error) => {
      setAction(null)
      notifications.show({ color: 'red', message: error.message })
      void invitation.refetch()
    }
    if (action === 'accept') {
      accept.mutate({ invitationId }, {
        onSuccess: () => navigate({ to: '/', replace: true }),
        onError,
      })
    } else {
      decline.mutate({ invitationId }, { onSuccess: () => setAction(null), onError })
    }
  }

  if (decline.isSuccess) {
    return (
      <AuthPanel title="Invitation declined">
        <P className="mt-4">If you change your mind, ask an owner or admin to invite you again.</P>
        <Button component={Link} to="/" mt="lg" variant="default">Continue</Button>
      </AuthPanel>
    )
  }

  if (!invitation.isFetchedAfterMount || invitation.isPending) {
    return <AuthPanel title="Organization invitation"><P className="mt-4" role="status">Loading invitation…</P></AuthPanel>
  }

  if (invitation.isError) {
    const code = invitation.error.cause
    return (
      <AuthPanel title="Invitation unavailable">
        <P className="mt-4">
          {code === 'YOU_ARE_NOT_THE_RECIPIENT_OF_THE_INVITATION'
            ? 'This invitation is for another email address. Open it with the account that received the invitation.'
            : code === 'INVITATION_NOT_FOUND'
              ? 'This invitation is no longer available. Ask an owner or admin to send you a new one.'
              : invitation.error.message}
        </P>
      </AuthPanel>
    )
  }

  const invite = invitation.data
  return (
    <AuthPanel title={`Join ${invite.organizationName}`}>
      <dl className="my-6 grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-3 border-y border-gray-200 py-4 text-sm">
        <dt className="text-gray-600">Invited by</dt>
        <dd className="wrap-anywhere">{invite.inviterEmail}</dd>
        <dt className="text-gray-600">Your role</dt>
        <dd><MemberRoleBadge role={invite.role ?? 'member'} /></dd>
        <dt className="text-gray-600">Expires</dt>
        <dd>{new Date(invite.expiresAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</dd>
      </dl>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setAction('accept')}>Join organization</Button>
        <Button variant="default" onClick={() => setAction('decline')}>Decline</Button>
      </div>
      {action && (
        <InvitationConfirmationDialog
          action={action}
          invite={invite}
          busy={busy}
          onClose={() => { if (!busy) setAction(null) }}
          onConfirm={confirm}
        />
      )}
    </AuthPanel>
  )
}
