import { IconArrowDown, IconArrowsSort, IconArrowUp } from '@tabler/icons-react'
import type { DirectoryQuery, MemberSort } from '@/screens/members/search-schema'
import type { Member } from '@/api/modules/members/lib'
import { MemberActions } from './member-actions'
import { MemberRoleBadge } from './member-role-badge'

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'joined', label: 'Date joined' },
] as const
const dateFormat = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

type Props = {
  members: Member[]
  email?: string
  owner: boolean
  canManage: boolean
  query: DirectoryQuery
  onSort: (column: MemberSort) => void
}

export function MemberTable({ members, email, owner, canManage, query, onSort }: Props) {
  return (
    <div className="overflow-x-auto">
      <table aria-label="Organization members" className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-y border-gray-200 bg-cloud text-xs text-gray-600">
          <tr>
            {columns.map(({ key, label }) => {
              const selected = key === query.sort
              const Icon = selected
                ? query.direction === 'asc'
                  ? IconArrowUp
                  : IconArrowDown
                : IconArrowsSort
              return (
                <th
                  key={key}
                  scope="col"
                  aria-sort={
                    selected ? (query.direction === 'asc' ? 'ascending' : 'descending') : undefined
                  }
                  className="px-4 py-1"
                >
                  <button
                    type="button"
                    onClick={() => onSort(key)}
                    className={`inline-flex items-center gap-1.5 py-2 font-semibold hover:text-brand ${selected ? 'text-ink' : ''}`}
                  >
                    {label}
                    <Icon size={14} aria-hidden />
                  </button>
                </th>
              )
            })}
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {members.map((member) => (
            <tr key={member.id} className="hover:bg-cloud">
              <td className="max-w-60 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="grid size-8 shrink-0 place-items-center rounded-sm bg-indigo-50 font-semibold text-brand"
                  >
                    {(member.user.name || member.user.email).charAt(0).toUpperCase()}
                  </span>
                  <span
                    title={member.user.name || member.user.email}
                    className="truncate font-medium"
                  >
                    {member.user.name || member.user.email}
                  </span>
                </div>
              </td>
              <td className="max-w-72 truncate px-4 py-3 text-gray-600" title={member.user.email}>
                {member.user.email}
              </td>
              <td className="px-4 py-3">
                <MemberRoleBadge role={member.role} />
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                {dateFormat.format(new Date(member.createdAt))}
              </td>
              <td className="w-12 px-2 text-right">
                <MemberActions
                  member={member}
                  owner={owner}
                  canEdit={
                    Boolean(email) &&
                    canManage &&
                    email !== member.user.email &&
                    (owner || !member.role.split(',').includes('owner'))
                  }
                />
              </td>
            </tr>
          ))}
          {!members.length && (
            <tr>
              <td colSpan={5} className="p-8 text-center text-gray-600">
                No members match your filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
