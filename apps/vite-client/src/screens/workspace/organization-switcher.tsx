import { AppDialog } from '@/components/ui/app-dialog'
import { useState } from 'react'
import { Menu } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconBuildingCommunity, IconCheck, IconPlus, IconSelector } from '@tabler/icons-react'
import { useSwitchOrganization } from '@/api/modules/organization/hooks'
import { CreateOrganizationForm } from '@/components/organization/create-organization-form'

type Props = {
  organizations: { id: string; name: string; slug: string }[]
  compact: boolean
  activeId?: string | null
  onSelect: () => void
}

export function OrganizationSwitcher({ organizations, activeId, compact, onSelect }: Props) {
  const [creating, setCreating] = useState(false)
  const change = useSwitchOrganization()
  const active = organizations.find((org) => org.id === activeId)
  return (
    <>
      <Menu
        width={compact ? 240 : 'target'}
        position={compact ? 'right-start' : 'bottom-start'}
        shadow="md"
        classNames={{ itemLabel: 'min-w-0 flex-1' }}
      >
        <Menu.Target>
          <button
            type="button"
            disabled={change.isPending}
            aria-label={`Switch organization: ${active?.name ?? 'Choose organization'}`}
            title={compact ? active?.name : undefined}
            className={`flex w-full items-center gap-3 rounded-sm border border-[#dedee9] bg-white text-left hover:border-brand ${compact ? 'justify-center p-1' : 'p-3'}`}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-[#eceaff] text-brand">
              <IconBuildingCommunity size={20} />
            </span>
            {!compact && (
              <span className="min-w-0 flex-1">
                <strong className="block truncate text-sm" title={active?.name}>
                  {active?.name ?? 'Choose organization'}
                </strong>
                <span className="block truncate text-xs text-gray-600" title={active?.slug}>
                  {active?.slug}
                </span>
              </span>
            )}
            {!compact && <IconSelector size={16} className="shrink-0 text-gray-500" />}
          </button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Label>Switch organization</Menu.Label>
          <div className="max-h-60 overflow-y-auto">
            {organizations.map((org) => (
              <Menu.Item
                key={org.id}
                rightSection={org.id === activeId && <IconCheck size={16} />}
                onClick={() => {
                  if (org.id === activeId) return onSelect()
                  change.mutate(org.id, {
                    onSuccess: onSelect,
                    onError: (error) =>
                      notifications.show({ color: 'red', message: error.message }),
                  })
                }}
              >
                <span className="block truncate" title={org.name}>
                  {org.name}
                </span>
                <span className="block truncate text-xs text-gray-600" title={org.slug}>
                  {org.slug}
                </span>
              </Menu.Item>
            ))}
          </div>
          <Menu.Divider />
          <Menu.Item leftSection={<IconPlus size={16} />} onClick={() => setCreating(true)}>
            Create organization
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
      <AppDialog
        opened={creating}
        onClose={() => setCreating(false)}
        title="New organization"
        icon={IconBuildingCommunity}
      >
        <CreateOrganizationForm
          withSlug
          onCancel={() => setCreating(false)}
          onCreated={() => {
            setCreating(false)
            onSelect()
          }}
        />
      </AppDialog>
    </>
  )
}
