import { Button, Modal } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useSignOut } from '@/api/modules/auth/hooks'

export function SignOutDialog({ opened, onClose }: { opened: boolean; onClose: () => void }) {
  const logout = useSignOut()
  return (
    <Modal
      opened={opened}
      onClose={() => {
        if (!logout.isPending) onClose()
      }}
      title="Sign out of RTQS?"
      classNames={{ title: 'font-semibold' }}
      size="xs"
      centered
      withCloseButton={false}
    >
      <div className="flex justify-end gap-2">
        <Button variant="default" data-autofocus disabled={logout.isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button
          color="red"
          loading={logout.isPending}
          onClick={() =>
            logout.mutate(undefined, {
              onError: (error) => notifications.show({ color: 'red', message: error.message }),
            })
          }
        >
          Sign out
        </Button>
      </div>
    </Modal>
  )
}
