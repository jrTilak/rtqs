import { useState } from 'react'
import { Alert, Button } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { IconCheck, IconInbox } from '@tabler/icons-react'
import { api } from '@/api'
import { roleLabel } from '@/api/modules/organization/roles'
import { AppDialog } from '@/components/ui/app-dialog'
import { DialogActions } from '@/components/ui/dialog-actions'
import { P } from '@/components/ui/p'
import { InvitationConfirmationDialog } from '@/screens/invitations/invitation-confirmation-dialog'
import { MemberRoleBadge } from '@/screens/members/member-role-badge'

export function PendingUserInvitations({ onboarding = false }: { onboarding?: boolean }) {
  const navigate = useNavigate()
  const invitations = useQuery(api.members.listUserInvitationsQueryOptions())
  const { data: organizations } = useQuery({ ...api.organization.listOrganizationsQueryOptions(), enabled: onboarding })
  const accept = api.members.useAcceptInvitation()
  const decline = api.members.useRejectInvitation()
  const [dialog, setDialog] = useState<{
    step: 'accept' | 'decline' | 'joined'
    invite: NonNullable<typeof invitations.data>[number]
  } | null>(null)
  const busy = accept.isPending || decline.isPending

  function close() {
    if (!busy) setDialog(null)
  }

  function confirm() {
    if (!dialog || busy || dialog.step === 'joined') return
    const { step, invite } = dialog
    const input = { invitationId: invite.id }
    const onError = (error: Error) => {
      notifications.show({ color: 'red', message: error.message })
      setDialog(null)
      void invitations.refetch()
    }
    if (step === 'accept') {
      accept.mutate(input, {
        onSuccess: () => {
          if (onboarding) setDialog({ step: 'joined', invite })
          else void navigate({ to: '/', replace: true })
        },
        onError,
      })
    } else {
      decline.mutate(input, { onSuccess: () => setDialog(null), onError })
    }
  }

  return (
    <section aria-labelledby="invitation-title">
      <h2 id="invitation-title" className="mb-5 text-2xl font-bold tracking-tight text-ink">
        Pending invitations
      </h2>
      {invitations.isError ? (
        <Alert color="red">
          {invitations.error.message}{' '}
          <Button size="xs" variant="subtle" onClick={() => void invitations.refetch()}>
            Try again
          </Button>
        </Alert>
      ) : !invitations.data ? (
        <P role="status">Loading invitations…</P>
      ) : invitations.data.length === 0 ? (
        <div className="rounded-sm border border-gray-200 p-5">
          <IconInbox size={26} className="mb-3 text-brand" aria-hidden />
          <h2 className="font-semibold text-ink">No pending invitations</h2>
          <P className="mt-2 text-sm">Ask an organization owner or admin to invite you by email.</P>
        </div>
      ) : (
        <ul className="grid gap-3">
          {invitations.data.map((invite) => (
            <li key={invite.id} className="rounded-sm border border-gray-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold text-ink">{invite.organizationName}</h2>
                <MemberRoleBadge role={invite.role ?? 'member'} />
              </div>
              <P className="mt-1 text-sm">
                Expires{' '}
                {new Date(invite.expiresAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
              </P>
              <div className="mt-4 flex gap-2">
                <Button size="xs" onClick={() => setDialog({ step: 'accept', invite })}>
                  Join
                </Button>
                <Button
                  size="xs"
                  variant="default"
                  onClick={() => setDialog({ step: 'decline', invite })}
                >
                  Decline
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {onboarding && !!organizations?.length && (
        <footer className="mt-6 flex justify-end border-t border-gray-200 pt-4">
          <Button component={Link} to="/">Go to dashboard</Button>
        </footer>
      )}
      {dialog?.step === 'joined' ? (
        <AppDialog opened onClose={close} title="Invitation accepted" icon={IconCheck}>
          <P>
            You joined <strong>{dialog.invite.organizationName}</strong> with the{' '}
            <strong>{roleLabel(dialog.invite.role ?? 'member')}</strong> role.
            Your dashboard now opens in this organization.
          </P>
          <DialogActions busy={false} onCancel={close} cancelLabel="Stay here">
            <Button component={Link} to="/">Go to dashboard</Button>
          </DialogActions>
        </AppDialog>
      ) : dialog && (
        <InvitationConfirmationDialog
          action={dialog.step}
          invite={dialog.invite}
          busy={busy}
          onClose={close}
          onConfirm={confirm}
        />
      )}
    </section>
  )
}
