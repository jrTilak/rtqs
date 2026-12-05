import { roleLabel } from '@/api/modules/organization/roles'

export function MemberRoleBadge({ role }: { role: string }) {
  const color =
    role === 'owner'
      ? 'bg-indigo-50 text-indigo-800'
      : role === 'admin'
        ? 'bg-blue-50 text-blue-800'
        : 'bg-gray-100 text-gray-700'
  return (
    <span className={`inline-block rounded-sm px-2 py-1 text-xs font-semibold ${color}`}>
      {roleLabel(role)}
    </span>
  )
}
