import { useQuery } from '@tanstack/react-query'
import { api } from '@/api'
import { IconAdjustmentsHorizontal, IconAlertTriangle } from '@tabler/icons-react'
import { Tabs } from '@mantine/core'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { OrganizationDetailsForm } from './organization-details-form'
import { OrganizationDangerZone } from './organization-danger-zone'

export function OrganizationScreen() {
  const session = useQuery(api.auth.getSessionQueryOptions())
  const organizations = useQuery(api.organization.listOrganizationsQueryOptions())
  const navigate = useNavigate({ from: '/organization' })
  const { tab } = useSearch({ from: '/_authenticated/_organization/organization' })
  const active = organizations.data?.find((org) => org.id === session.data?.session.activeOrganizationId)
  const role = useQuery(api.members.getActiveMemberRoleQueryOptions(active?.id ?? ''))
  if (!active) return null
  const owner = !role.isError && role.data?.role === 'owner'
  return (
    <div className="mx-auto w-full max-w-[54rem] px-4 py-6 sm:px-8 sm:py-10 lg:py-12">
      <Tabs
        key={active.id}
        value={owner ? tab : 'info'}
        keepMounted={false}
        className="overflow-hidden rounded-sm border border-gray-200 bg-white shadow-xs"
        classNames={{
          list: 'gap-3 border-b border-gray-200 bg-cloud px-4 before:hidden sm:gap-7 sm:px-8',
          tabSection: 'hidden sm:flex',
          tab: 'mb-0 rounded-none border-b-2 border-transparent px-0.5 py-4 text-sm font-semibold text-gray-600 hover:bg-transparent hover:text-ink data-[active]:border-brand data-[active]:text-brand',
        }}
        onChange={(value) => {
          if (value === 'info' || (value === 'danger' && owner)) {
            void navigate({ search: { tab: value }, resetScroll: false })
          }
        }}
      >
        <Tabs.List aria-label="Organization settings">
          <Tabs.Tab value="info" leftSection={<IconAdjustmentsHorizontal size={17} aria-hidden />}>
            Info
          </Tabs.Tab>
          {owner && (
            <Tabs.Tab
              value="danger"
              leftSection={<IconAlertTriangle size={17} aria-hidden />}
              className="data-[active]:border-red-600 data-[active]:text-red-700"
            >
              Danger zone
            </Tabs.Tab>
          )}
        </Tabs.List>
        <Tabs.Panel value="info">
          <OrganizationDetailsForm organization={active} />
        </Tabs.Panel>
        {owner && (
          <Tabs.Panel value="danger">
            <OrganizationDangerZone organization={active} />
          </Tabs.Panel>
        )}
      </Tabs>
    </div>
  )
}
