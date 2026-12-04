import { NativeSelect } from '@mantine/core'
import { type MemberRole, roleLabel } from '@/api/modules/members/lib'

export function RoleInput({
  value,
  onChange,
  owner,
}: {
  value: MemberRole
  onChange: (value: MemberRole) => void
  owner: boolean
}) {
  const roles = owner ? ['member', 'admin', 'owner'] : ['member', 'admin']
  return (
    <NativeSelect
      size="md"
      label="Role"
      value={value}
      data={roles.map((role) => ({ value: role, label: roleLabel(role) }))}
      onChange={(event) => onChange(event.currentTarget.value as MemberRole)}
    />
  )
}
