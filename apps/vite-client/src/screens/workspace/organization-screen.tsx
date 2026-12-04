import { useSession } from '@/api/modules/auth/hooks'
import { useOrganizations } from '@/api/modules/organization/hooks'
import { OrganizationDetailsForm } from './organization-details-form'

export function OrganizationScreen() {
  const session = useSession()
  const organizations = useOrganizations()
  const active = organizations.data?.find((org) => org.id === session.data?.activeOrganizationId)
  if (!active) return null

  return <OrganizationDetailsForm key={active.id} organization={active} />
}
