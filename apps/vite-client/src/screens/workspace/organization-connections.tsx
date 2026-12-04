import { useState } from 'react'
import { Alert, Badge, Button } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconUnlink } from '@tabler/icons-react'
import {
  useConnectGmail,
  useGmailConnections,
  useUpdateGmail,
} from '@/api/modules/connections/hooks'
import { AppDialog } from '@/components/ui/app-dialog'
import { DialogActions } from '@/components/ui/dialog-actions'

export function OrganizationConnections({
  id,
  owner,
  callbackFailed,
}: {
  id: string
  owner: boolean
  callbackFailed: boolean
}) {
  const connections = useGmailConnections(id)
  const connect = useConnectGmail(id)
  const update = useUpdateGmail(id)
  const [removing, setRemoving] = useState<{ id: string; email: string } | null>(null)
  const onError = (error: Error) => notifications.show({ color: 'red', message: error.message })
  const accounts = connections.data?.accounts ?? []
  return (
    <section className="grid gap-5 px-5 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-sm border border-gray-200">
          <img src="/gmail.png" alt="" width={36} height={36} />
        </span>
        <div className="min-w-40 flex-1">
          <h2 className="text-base font-semibold text-ink">Gmail</h2>
          <p className="mt-1 text-sm leading-6 text-gray-600">
            Organization invitations are sent from the primary address.
          </p>
        </div>
        {owner && connections.data && (
          <Button
            disabled={!connections.data.enabled}
            loading={connect.isPending}
            onClick={() => connect.mutate(undefined, { onError })}
          >
            {accounts.length ? 'Add Gmail account' : 'Connect Gmail'}
          </Button>
        )}
      </div>
      {callbackFailed && (
        <Alert color="red">
          Gmail authorization was not completed. Try again and allow permission to send email.
        </Alert>
      )}
      {connections.isError ? (
        <Alert color="red">
          {connections.error.message}{' '}
          <Button variant="subtle" onClick={() => void connections.refetch()}>
            Try again
          </Button>
        </Alert>
      ) : !connections.data ? (
        <p role="status">Loading Gmail accounts…</p>
      ) : (
        <>
          {!connections.data.enabled && (
            <Alert color="yellow">
              Google OAuth must be configured on the server to use Gmail.
            </Alert>
          )}
          {accounts.length === 0 ? (
            <p className="border-t border-gray-200 pt-4 text-sm text-gray-600">
              {owner
                ? 'No Gmail account connected. Google will ask for permission to send email.'
                : 'Ask an organization owner to connect a Gmail sender.'}
            </p>
          ) : (
            <ul
              aria-label="Connected Gmail accounts"
              className="divide-y divide-gray-200 border-y border-gray-200"
            >
              {accounts.map((account) => (
                <li key={account.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="min-w-0 break-all font-medium">{account.email}</span>
                  {account.primary && <Badge variant="light">Primary</Badge>}
                  {owner && (
                    <div className="ml-auto flex flex-wrap gap-2">
                      {!account.primary && (
                        <Button
                          size="xs"
                          variant="light"
                          disabled={update.isPending}
                          onClick={() =>
                            update.mutate({ accountId: account.id, action: 'primary' }, { onError })
                          }
                        >
                          Make primary
                        </Button>
                      )}
                      <Button
                        size="xs"
                        variant="default"
                        disabled={update.isPending}
                        onClick={() => setRemoving(account)}
                      >
                        Disconnect
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <AppDialog
        opened={!!removing}
        onClose={() => {
          if (!update.isPending) setRemoving(null)
        }}
        title="Disconnect Gmail?"
        icon={IconUnlink}
      >
        <p className="text-sm leading-6">
          This organization will stop sending invitations from{' '}
          <strong className="break-all">{removing?.email}</strong>.
        </p>
        <DialogActions busy={update.isPending} onCancel={() => setRemoving(null)}>
          <Button
            color="red"
            loading={update.isPending}
            onClick={() => {
              if (removing)
                update.mutate(
                  { accountId: removing.id, action: 'disconnect' },
                  { onError, onSuccess: () => setRemoving(null) },
                )
            }}
          >
            Disconnect
          </Button>
        </DialogActions>
      </AppDialog>
    </section>
  )
}
