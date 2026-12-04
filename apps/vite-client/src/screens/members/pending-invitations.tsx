import { Alert, Button } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useCancelInvitation, useInvitations } from '@/api/modules/members/hooks'
import { roleLabel } from '@/api/modules/members/lib'

export function PendingInvitations({ id }: { id: string }) {
  const invitations = useInvitations(id)
  const cancel = useCancelInvitation(id)
  if (invitations.isError) return <Alert color="red">{invitations.error.message}</Alert>
  if (!invitations.data?.length) return null
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Pending invitations</h2>
      <ul className="divide-y divide-gray-200 rounded-sm border border-gray-200">
        {invitations.data.map((invite) => (
          <li key={invite.id} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium" title={invite.email}>
                {invite.email}
              </p>
              <span className="text-xs text-gray-600">{roleLabel(invite.role ?? 'member')}</span>
            </div>
            <Button
              variant="subtle"
              color="gray"
              size="xs"
              aria-label={`Cancel invitation for ${invite.email}`}
              disabled={cancel.isPending}
              onClick={() =>
                cancel.mutate(invite.id, {
                  onError: (error) => notifications.show({ color: 'red', message: error.message }),
                })
              }
            >
              Cancel invitation
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
