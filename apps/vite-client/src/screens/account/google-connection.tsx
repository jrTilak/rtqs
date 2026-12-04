import { Alert, Button } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconBrandGoogle } from '@tabler/icons-react'
import {
  useConnectGoogle,
  useDisconnectGoogle,
  useGoogleConnection,
} from '@/api/modules/auth/hooks'

export function GoogleConnection({ callbackError }: { callbackError?: string }) {
  const connection = useGoogleConnection()
  const connect = useConnectGoogle()
  const disconnect = useDisconnectGoogle()
  const onError = (error: Error) => notifications.show({ color: 'red', message: error.message })
  if (connection.isError)
    return (
      <Alert color="red">
        {connection.error.message}{' '}
        <Button size="xs" variant="subtle" onClick={() => void connection.refetch()}>
          Try again
        </Button>
      </Alert>
    )
  if (!connection.data) return <p role="status">Loading connections…</p>
  const { accounts, enabled } = connection.data
  return (
    <div className="grid gap-4">
      {callbackError && (
        <Alert color="red" role="alert">
          {callbackError === "email_doesn't_match"
            ? 'Choose the Google account that matches your RTQS email.'
            : 'Google account linking was unsuccessful. Try again.'}
        </Alert>
      )}
      <div className="flex flex-wrap items-center gap-3 rounded-sm border border-gray-200 p-4">
        <span className="grid size-10 place-items-center rounded-sm border border-gray-200">
          <IconBrandGoogle size={22} aria-hidden />
        </span>
        <div className="mr-auto">
          <h3 className="font-semibold">Google</h3>
          <p className="text-sm text-gray-600">
            {accounts.length
              ? 'Connected'
              : enabled
                ? 'Not connected'
                : 'Unavailable on this server'}
          </p>
        </div>
        {accounts.length ? (
          accounts.map((account) => (
            <Button
              key={account.id}
              variant="default"
              loading={disconnect.isPending}
              onClick={() => disconnect.mutate(account.id, { onError })}
            >
              Disconnect
            </Button>
          ))
        ) : (
          <Button
            variant="default"
            disabled={!enabled}
            loading={connect.isPending}
            onClick={() => connect.mutate(undefined, { onError })}
          >
            Connect Google
          </Button>
        )}
      </div>
    </div>
  )
}
