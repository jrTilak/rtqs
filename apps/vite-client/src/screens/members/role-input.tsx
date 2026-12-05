import { Select } from '@mantine/core'
import { type MemberRole } from '@/api/modules/members/lib'
import { roleLabel } from '@/api/modules/organization/roles'

export function RoleInput({
  value,
  onChange,
  owner,
  position = 'bottom-start',
}: {
  value: MemberRole
  onChange: (value: MemberRole) => void
  owner: boolean
  position?: 'top-start' | 'bottom-start'
}) {
  const roles: MemberRole[] = owner ? ['member', 'admin', 'owner'] : ['member', 'admin']
  return (
    <Select<MemberRole>
      size="md"
      label="Role"
      value={value}
      allowDeselect={false}
      comboboxProps={{ position, width: 'target', withinPortal: true }}
      floatingHeight={position === 'top-start' ? 'viewport' : undefined}
      data={roles.map((role) => ({ value: role, label: roleLabel(role) }))}
      onChange={(role) => {
        if (role !== null) onChange(role)
      }}
    />
  )
}
