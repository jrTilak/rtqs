import { useQuery } from '@tanstack/react-query'
import { api } from '@/api'
import { Alert, Button } from '@mantine/core'
import { IconUserPlus } from '@tabler/icons-react'
import { InvitationActions } from './invitation-actions'
import { MemberRoleBadge } from './member-role-badge'

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export function PendingInvitations({ id, onInvite }: { id: string; onInvite: () => void }) {
  const invitations = useQuery(api.members.listInvitationsQueryOptions(id))
  return (
    <section className="min-w-0 rounded-sm border border-gray-200 bg-white">
      <div className="flex justify-end px-4 py-4 sm:px-5">
        <Button leftSection={<IconUserPlus size={16} />} onClick={onInvite}>
          Invite member
        </Button>
      </div>
      {invitations.isError ? (
        <Alert color="red">
          {invitations.error.message}{' '}
          <Button size="xs" variant="subtle" onClick={() => void invitations.refetch()}>
            Try again
          </Button>
        </Alert>
      ) : !invitations.data ? (
        <p className="px-4 pb-4 text-sm" role="status">
          Loading invitations…
        </p>
      ) : invitations.data.length === 0 ? (
        <p className="border-t border-gray-200 px-4 py-8 text-center text-sm text-gray-600">
          No pending invitations.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table
            aria-label="Pending invitations"
            className="w-full min-w-[640px] text-left text-sm"
          >
            <thead className="border-y border-gray-200 bg-cloud text-xs text-gray-600">
              <tr>
                {['Email', 'Role', 'Expires'].map((label) => (
                  <th scope="col" className="px-4 py-3" key={label}>
                    {label}
                  </th>
                ))}
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {invitations.data.map((invite) => {
                const role = invite.role ?? 'member'
                return (
                  <tr key={invite.id}>
                    <td className="max-w-64 truncate px-4 py-3 font-medium" title={invite.email}>
                      {invite.email}
                    </td>
                    <td className="px-4 py-3">
                      <MemberRoleBadge role={role} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                      {dateFormat.format(new Date(invite.expiresAt))}
                    </td>
                    <td className="px-3 py-2">
                      <InvitationActions organizationId={id} invitation={invite} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
