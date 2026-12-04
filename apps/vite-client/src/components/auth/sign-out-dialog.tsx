import { AppDialog } from '@/components/ui/app-dialog'
import { DialogActions } from '@/components/ui/dialog-actions'
import { IconLogout } from '@tabler/icons-react'
import { Button } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useSignOut } from '@/api/modules/auth/hooks'

export function SignOutDialog({
  opened,
  onClose,
  invitation,
}: {
  opened: boolean
  onClose: () => void
  invitation?: string
}) {
  const logout = useSignOut()
  return (
    <AppDialog
      opened={opened}
      onClose={() => {
        if (!logout.isPending) onClose()
      }}
      title="Sign out of RTQS?"
      icon={IconLogout}
    >
      <DialogActions onCancel={onClose} busy={logout.isPending} focusCancel>
        <Button
          color="red"
          loading={logout.isPending}
          onClick={() =>
            logout.mutate(invitation, {
              onError: (error) => notifications.show({ color: 'red', message: error.message }),
            })
          }
        >
          Sign out
        </Button>
      </DialogActions>
    </AppDialog>
  )
}
