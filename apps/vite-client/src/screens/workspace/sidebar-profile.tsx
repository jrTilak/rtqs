import { Avatar } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/api'
import { roleLabel } from '@/api/modules/organization/roles'

type Props = {
  label: string
  image?: string | null
  compact: boolean
  organizationId: string
}

export function SidebarProfile({ label, image, compact, organizationId }: Props) {
  const { data } = useQuery(api.members.getActiveMemberRoleQueryOptions(organizationId))
  const role = data?.role && roleLabel(data.role)

  return (
    <div
      className={`flex min-h-10 items-center gap-2.5 ${compact ? 'justify-center' : 'px-2'}`}
      title={compact ? [label, role].filter(Boolean).join(' · ') : undefined}
    >
      <Avatar
        src={image}
        name={label}
        color="indigo"
        variant="light"
        radius="xl"
        size={32}
        aria-hidden
      />
      <div className={compact ? 'sr-only' : 'min-w-0'}>
        <p className="w-full truncate text-sm leading-tight font-semibold text-ink">{label}</p>
        {role && <p className="mt-0.5 truncate text-xs leading-tight text-gray-600">{role}</p>}
      </div>
    </div>
  )
}
