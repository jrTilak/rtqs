import { Button } from '@mantine/core'
import { IconMail } from '@tabler/icons-react'
import { roleLabel } from '@/api/modules/organization/roles'
import { AppDialog } from '@/components/ui/app-dialog'
import { DialogActions } from '@/components/ui/dialog-actions'
import { P } from '@/components/ui/p'

type Props = {
  action: 'accept' | 'decline'
  invite: { organizationName: string; role?: string | null }
  busy: boolean
  onClose: () => void
  onConfirm: () => void
}

export function InvitationConfirmationDialog({ action, invite, busy, onClose, onConfirm }: Props) {
  const accepting = action === 'accept'
  return (
    <AppDialog opened onClose={onClose} title={accepting ? 'Join organization?' : 'Decline invitation?'} icon={IconMail}>
      <P>
        {accepting ? (
          <>
            You’ll join <strong>{invite.organizationName}</strong> with the{' '}
            <strong>{roleLabel(invite.role ?? 'member')}</strong> role.
            Accepting makes this your active organization.
          </>
        ) : (
          <>
            Declining removes this invitation from your list. If you want to join{' '}
            <strong>{invite.organizationName}</strong> later, an owner or admin will need to
            send you a new invitation.
          </>
        )}
      </P>
      <DialogActions busy={busy} onCancel={onClose} focusCancel>
        <Button loading={busy} color={accepting ? undefined : 'red'} onClick={onConfirm}>
          {accepting ? 'Join organization' : 'Decline invitation'}
        </Button>
      </DialogActions>
    </AppDialog>
  )
}
