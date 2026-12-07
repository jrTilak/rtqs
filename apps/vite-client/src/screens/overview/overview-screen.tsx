import { useQuery } from '@tanstack/react-query'
import { api } from '@/api'
import { MembershipCount } from './membership-count'

export function OverviewScreen() {
  const { data: session } = useQuery(api.auth.getSessionQueryOptions())
  const organizationId = session?.session.activeOrganizationId
  if (!organizationId) return null

  return (
    <section className="mx-auto w-full max-w-[54rem] px-4 py-6 sm:px-8 sm:py-10" aria-labelledby="membership-title">
      <h2 id="membership-title" className="mb-4 text-xl font-semibold tracking-tight text-ink">
        Membership
      </h2>
      <dl className="grid divide-y divide-gray-200 rounded-sm border border-gray-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <MembershipCount organizationId={organizationId} label="Total members" role="" />
        <MembershipCount organizationId={organizationId} label="Admins" role="admin" />
        <MembershipCount organizationId={organizationId} label="Guests" role="member" />
      </dl>
    </section>
  )
}
