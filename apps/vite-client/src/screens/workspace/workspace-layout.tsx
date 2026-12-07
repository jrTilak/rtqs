import { useEffect } from 'react'
import { IconLayoutSidebarLeftCollapse, IconLayoutSidebarLeftExpand } from '@tabler/icons-react'
import { ActionIcon, AppShell, Burger } from '@mantine/core'
import { useDisclosure, useLocalStorage, useMediaQuery } from '@mantine/hooks'
import { Link, Outlet, useLocation } from '@tanstack/react-router'
import { OrganizationSwitcher } from './organization-switcher'
import { SidebarProfile } from './sidebar-profile'
import { workspaceLinks } from './navigation'

type Props = {
  activeOrganizationId?: string | null
  userImage?: string | null
  userLabel: string
  organizations: { id: string; name: string; slug: string }[]
}

export function WorkspaceLayout({ activeOrganizationId, userLabel, userImage, organizations }: Props) {
  const [opened, { toggle, close }] = useDisclosure(false)
  const [collapsed, setCollapsed] = useLocalStorage({
    key: 'rtqs-sidebar-collapsed',
    defaultValue: false,
  })
  const desktop = useMediaQuery('(min-width: 48em)')
  const compact = !!desktop && collapsed
  const pathname = useLocation({ select: (location) => location.pathname })
  const title = workspaceLinks.find((link) => link.to === pathname)?.label ?? 'Overview'
  useEffect(() => {
    const previous = document.title
    document.title = `${title} · RTQS`
    return () => {
      document.title = previous
    }
  }, [title])
  return (
    <AppShell
      layout="alt"
      header={{ height: 65 }}
      navbar={{ width: compact ? 68 : 264, breakpoint: 'sm', collapsed: { mobile: !opened } }}
    >
      <AppShell.Navbar
        id="workspace-sidebar"
        aria-label="Workspace"
        className={`bg-cloud ${compact ? 'px-2' : 'px-4'}`}
      >
        <div className="flex items-center justify-between">
          <Link
            aria-label="RTQS overview"
            to="/"
            onClick={close}
            className="flex h-[65px] shrink-0 items-center gap-2 px-2 text-xl font-black tracking-tight text-ink"
          >
            <img src={`${import.meta.env.BASE_URL}rtqs-logo.svg`} width="30" height="30" alt="" />
            {!compact && 'RTQS'}
          </Link>
          <Burger
            hiddenFrom="sm"
            opened={opened}
            onClick={close}
            size="sm"
            aria-label="Close navigation"
          />
        </div>
        <div className="mt-4">
          <OrganizationSwitcher
            compact={compact}
            organizations={organizations}
            activeId={activeOrganizationId}
            onSelect={close}
          />
        </div>
        <nav aria-label="Organization" className="mt-6 flex flex-1 flex-col overflow-y-auto pb-2">
          {workspaceLinks.map(({ to, label, icon: Icon }) => (
            <Link
              title={compact ? label : undefined}
              aria-label={label}
              key={to}
              to={to}
              target={to === '/account' ? '_blank' : undefined}
              rel={to === '/account' ? 'noopener noreferrer' : undefined}
              activeOptions={{ exact: true }}
              onClick={close}
              className={`mb-1 flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-semibold text-[#55556b] hover:bg-[#efeff6] ${to === '/organization' ? 'mt-auto' : ''}`}
              activeProps={{ className: 'bg-[#eae8ff] text-brand' }}
            >
              <Icon size={18} stroke={1.7} />
              {!compact && label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-[#dfdfeb] py-3">
          <SidebarProfile
            compact={compact}
            label={userLabel}
            image={userImage}
            organizationId={activeOrganizationId ?? ''}
          />
        </div>
      </AppShell.Navbar>
      <AppShell.Header className="flex items-center gap-4 px-5 sm:px-8">
        <Burger
          hiddenFrom="sm"
          opened={opened}
          onClick={toggle}
          size="sm"
          aria-label="Toggle workspace navigation"
          aria-expanded={opened}
          aria-controls="workspace-sidebar"
        />
        <ActionIcon
          visibleFrom="sm"
          variant="subtle"
          color="gray"
          aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!compact}
          aria-controls="workspace-sidebar"
          onClick={() => setCollapsed(!collapsed)}
        >
          {compact ? (
            <IconLayoutSidebarLeftExpand size={20} />
          ) : (
            <IconLayoutSidebarLeftCollapse size={20} />
          )}
        </ActionIcon>
        <h1 className="text-lg font-bold tracking-tight">{title}</h1>
      </AppShell.Header>
      <AppShell.Main className="bg-white">
        <Outlet />
      </AppShell.Main>
    </AppShell>
  )
}
