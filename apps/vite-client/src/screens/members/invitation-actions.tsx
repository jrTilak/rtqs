import { useState } from 'react'
import { Button } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconMailForward, IconMailOff } from '@tabler/icons-react'
import { useCancelInvitation, useInviteMember } from '@/api/modules/members/hooks'
import { MailConnectionNotice } from './mail-connection-notice'
import { AppDialog } from '@/components/ui/app-dialog'
import { DialogActions } from '@/components/ui/dialog-actions'

type Props = {
  organizationId: string
  invitation: { id: string; email: string; role?: string | null }
}

export function InvitationActions({ organizationId, invitation }: Props) {
  const [confirming, setConfirming] = useState(false)
  const resend = useInviteMember(organizationId)
  const cancel = useCancelInvitation(organizationId)
  const role = invitation.role ?? 'member'
  const onError = (error: Error) => notifications.show({ color: 'red', message: error.message })
  const close = () => {
    if (!cancel.isPending) setConfirming(false)
  }

  return (
    <>
      <div className="flex items-center justify-end gap-2">
        {(role === 'owner' || role === 'admin' || role === 'member') && (
          <Button
            size="xs"
            variant="light"
            leftSection={<IconMailForward size={15} aria-hidden />}
            aria-label={`Resend invitation for ${invitation.email}`}
            loading={resend.isPending}
            disabled={cancel.isPending}
            onClick={() =>
              resend.mutate(
                { email: invitation.email, role, resend: true },
                { onError, onSuccess: () => notifications.show({ message: 'Invitation resent.' }) },
              )
            }
          >
            Resend
          </Button>
        )}
        <Button
          size="xs"
          variant="default"
          className="text-gray-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          leftSection={<IconMailOff size={15} aria-hidden />}
          aria-label={`Cancel invitation for ${invitation.email}`}
          disabled={resend.isPending || cancel.isPending}
          onClick={() => setConfirming(true)}
        >
          Cancel
        </Button>
      </div>
      {(resend.error?.cause === 'GMAIL_CONNECTION_REQUIRED' ||
        resend.error?.cause === 'GMAIL_DELIVERY_FAILED') && (
        <MailConnectionNotice deliveryFailed={resend.error.cause === 'GMAIL_DELIVERY_FAILED'} />
      )}
      <AppDialog opened={confirming} onClose={close} title="Cancel invitation?" icon={IconMailOff}>
        <p className="text-sm text-gray-700">
          The invitation link for <strong className="wrap-anywhere">{invitation.email}</strong> will
          stop working.
        </p>
        <DialogActions
          onCancel={close}
          cancelLabel="Keep invitation"
          busy={cancel.isPending}
          focusCancel
        >
          <Button
            color="red"
            loading={cancel.isPending}
            onClick={() =>
              cancel.mutate(invitation.id, {
                onError,
                onSuccess: () => setConfirming(false),
              })
            }
          >
            Cancel invitation
          </Button>
        </DialogActions>
      </AppDialog>
    </>
  )
}
