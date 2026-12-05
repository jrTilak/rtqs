import { api } from '@/api'
import { AppDialog } from '@/components/ui/app-dialog'
import { DialogActions } from '@/components/ui/dialog-actions'
import { useState } from 'react'
import { ActionIcon, Button, Menu } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconCopy, IconDots, IconUserMinus, IconUserEdit } from '@tabler/icons-react'
import type { Member, MemberRole } from '@/api/modules/members/lib'
import { RoleInput } from './role-input'

export function MemberActions({
  member,
  owner,
  canEdit,
}: {
  member: Member
  owner: boolean
  canEdit: boolean
}) {
  const [action, setAction] = useState<'role' | 'remove' | null>(null)
  const [role, setRole] = useState<MemberRole>(member.role as MemberRole)
  const update = api.members.useUpdateMemberRole()
  const remove = api.members.useRemoveMember()
  const busy = update.isPending || remove.isPending
  const label = member.user.name || member.user.email
  const close = () => setAction(null)
  const onError = (error: Error) => notifications.show({ color: 'red', message: error.message })
  return (
    <>
      <Menu position="bottom-end">
        <Menu.Target>
          <ActionIcon variant="subtle" color="gray" aria-label={`Manage ${member.user.email}`}>
            <IconDots size={18} />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item
            leftSection={<IconCopy size={16} />}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(member.user.email)
                notifications.show({ message: 'Email copied.' })
              } catch {
                notifications.show({ color: 'red', message: 'Couldn’t copy the email address.' })
              }
            }}
          >
            Copy email
          </Menu.Item>
          {canEdit && (
            <>
              <Menu.Divider />
              <Menu.Item
                leftSection={<IconUserEdit size={16} />}
                onClick={() => {
                  setRole(member.role as MemberRole)
                  setAction('role')
                }}
              >
                Change role
              </Menu.Item>
              <Menu.Item
                color="red"
                leftSection={<IconUserMinus size={16} />}
                onClick={() => setAction('remove')}
              >
                Remove member
              </Menu.Item>
            </>
          )}
        </Menu.Dropdown>
      </Menu>
      <AppDialog
        opened={canEdit && action !== null}
        icon={action === 'role' ? IconUserEdit : IconUserMinus}
        title={action === 'role' ? `Change role for ${label}` : `Remove ${label}?`}
        onClose={() => {
          if (!busy) close()
        }}
      >
        {action === 'role' && (
          <RoleInput position="top-start" value={role} owner={owner} onChange={setRole} />
        )}
        {action === 'remove' && (
          <p className="text-sm text-gray-600">They will lose access to this organization.</p>
        )}
        <DialogActions onCancel={close} busy={busy} focusCancel={action === 'remove'}>
          {action === 'role' ? (
            <Button
              loading={busy}
              disabled={role === member.role}
              onClick={() =>
                update.mutate(
                  { organizationId: member.organizationId, memberId: member.id, role },
                  { onSuccess: close, onError },
                )
              }
            >
              Save role
            </Button>
          ) : (
            <Button
              color="red"
              loading={busy}
              onClick={() =>
                remove.mutate(
                  { organizationId: member.organizationId, memberIdOrEmail: member.id },
                  { onSuccess: close, onError },
                )
              }
            >
              Remove member
            </Button>
          )}
        </DialogActions>
      </AppDialog>
    </>
  )
}
