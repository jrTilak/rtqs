import { IconAdjustmentsHorizontal, IconAlertTriangle, IconPlug } from '@tabler/icons-react'
import { Tabs } from '@mantine/core'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useSession } from '@/api/modules/auth/hooks'
import { useMemberRole } from '@/api/modules/members/hooks'
import { useOrganizations } from '@/api/modules/organization/hooks'
import { OrganizationDetailsForm } from './organization-details-form'
import { OrganizationDangerZone } from './organization-danger-zone'
import { OrganizationConnections } from './organization-connections'

export function OrganizationScreen() {
  const session = useSession()
  const organizations = useOrganizations()
  const navigate = useNavigate({ from: '/organization' })
  const { tab, gmail } = useSearch({ from: '/_authenticated/_organization/organization' })
  const active = organizations.data?.find((org) => org.id === session.data?.activeOrganizationId)
  const role = useMemberRole(active?.id ?? '')
  if (!active) return null
  const owner = !role.isError && role.data === 'owner'
  const canViewConnections = owner || (!role.isError && role.data === 'admin')
  return (
    <div className="mx-auto w-full max-w-[54rem] px-4 py-6 sm:px-8 sm:py-10 lg:py-12">
      <Tabs
        key={active.id}
        value={tab === 'connections' && canViewConnections ? 'connections' : owner ? tab : 'info'}
        keepMounted={false}
        className="overflow-hidden rounded-sm border border-gray-200 bg-white shadow-xs"
        classNames={{
          list: 'gap-3 border-b border-gray-200 bg-cloud px-4 before:hidden sm:gap-7 sm:px-8',
          tabSection: 'hidden sm:flex',
          tab: 'mb-0 rounded-none border-b-2 border-transparent px-0.5 py-4 text-sm font-semibold text-gray-600 hover:bg-transparent hover:text-ink data-[active]:border-brand data-[active]:text-brand',
        }}
        onChange={(value) => {
          if (
            value === 'info' ||
            (value === 'connections' && canViewConnections) ||
            (value === 'danger' && owner)
          ) {
            void navigate({ search: { tab: value }, resetScroll: false })
          }
        }}
      >
        <Tabs.List aria-label="Organization settings">
          <Tabs.Tab value="info" leftSection={<IconAdjustmentsHorizontal size={17} aria-hidden />}>
            Info
          </Tabs.Tab>
          {canViewConnections && (
            <Tabs.Tab value="connections" leftSection={<IconPlug size={17} aria-hidden />}>
              Connections
            </Tabs.Tab>
          )}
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
        {canViewConnections && (
          <Tabs.Panel value="connections">
            <OrganizationConnections
              id={active.id}
              owner={owner}
              callbackFailed={gmail === 'failed'}
            />
          </Tabs.Panel>
        )}
        {owner && (
          <Tabs.Panel value="danger">
            <OrganizationDangerZone organization={active} />
          </Tabs.Panel>
        )}
      </Tabs>
    </div>
  )
}
