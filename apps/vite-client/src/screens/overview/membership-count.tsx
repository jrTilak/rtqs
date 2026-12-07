import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { IconArrowUpRight } from '@tabler/icons-react'
import { api } from '@/api'
import type { DirectoryQuery } from '@/screens/members/search-schema'

type Props = {
  organizationId: string
  label: string
  role: DirectoryQuery['role']
}

export function MembershipCount({ organizationId, label, role }: Props) {
  const count = useQuery({
    ...api.members.searchMembersQueryOptions(organizationId, {
      search: '', role, sort: 'joined', direction: 'desc', page: 1, pageSize: 1,
    }),
    select: (page) => page.total,
  })

  return (
    <div className="group relative min-w-0 px-5 py-5 transition-colors hover:bg-cloud sm:px-6">
      <dt>
        <Link
          to="/members"
          search={{ role }}
          className="inline-flex items-center gap-1 text-sm font-medium text-gray-600 after:absolute after:inset-0 group-hover:text-brand focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-brand"
        >
          {label}
          <IconArrowUpRight size={14} aria-hidden />
        </Link>
      </dt>
      <dd className="mt-2 text-3xl font-semibold tracking-tight text-ink tabular-nums" aria-live="polite">
        {count.data !== undefined ? count.data.toLocaleString() : count.isError ? (
          <button type="button" className="relative z-10 text-sm font-medium text-brand" onClick={() => void count.refetch()}>
            Retry
          </button>
        ) : <span aria-label="Loading count">—</span>}
      </dd>
    </div>
  )
}
