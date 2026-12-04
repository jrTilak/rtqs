import { useState } from 'react'
import { Button, TextInput } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconTrash } from '@tabler/icons-react'
import { useDeleteOrganization } from '@/api/modules/organization/hooks'
import { AppDialog } from '@/components/ui/app-dialog'
import { DialogActions } from '@/components/ui/dialog-actions'

export function OrganizationDangerZone({
  organization,
}: {
  organization: { id: string; name: string }
}) {
  const [opened, setOpened] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const deletion = useDeleteOrganization()
  const matches = confirmation === organization.name && confirmation.length > 0
  function close() {
    if (!deletion.isPending) setOpened(false)
  }
  return (
    <section>
      <div className="flex items-start gap-4 px-5 py-6 sm:px-8 sm:py-8">
        <span className="grid size-10 shrink-0 place-items-center rounded-sm border border-red-100 bg-red-50 text-red-700">
          <IconTrash size={19} aria-hidden />
        </span>
        <div>
          <h2 className="text-base font-semibold tracking-tight text-ink">Delete organization</h2>
          <p className="mt-1 max-w-md text-sm leading-6 text-gray-600">
            Permanently delete this organization, its memberships, and its invitations.
          </p>
        </div>
      </div>
      <footer className="flex justify-end border-t border-gray-200 bg-cloud px-5 py-4 sm:px-8">
        <Button
          color="red"
          variant="outline"
          onClick={() => {
            setConfirmation('')
            setOpened(true)
          }}
        >
          Delete organization
        </Button>
      </footer>
      <AppDialog opened={opened} onClose={close} title="Delete organization?" icon={IconTrash}>
        <p className="text-sm text-gray-700">
          Type <strong className="wrap-anywhere">{organization.name}</strong> to confirm permanent
          deletion.
        </p>
        <TextInput
          label="Organization name"
          autoComplete="off"
          spellCheck={false}
          value={confirmation}
          disabled={deletion.isPending}
          onChange={(event) => setConfirmation(event.currentTarget.value)}
        />
        <DialogActions onCancel={close} busy={deletion.isPending}>
          <Button
            color="red"
            disabled={!matches}
            loading={deletion.isPending}
            onClick={() => {
              if (!matches || deletion.isPending) return
              deletion.mutate(organization.id, {
                onError: (error) => notifications.show({ color: 'red', message: error.message }),
              })
            }}
          >
            Delete organization
          </Button>
        </DialogActions>
      </AppDialog>
    </section>
  )
}
