import { useState } from 'react'
import { Avatar, Menu, UnstyledButton } from '@mantine/core'
import { Link } from '@tanstack/react-router'
import { IconChevronUp, IconLogout, IconSettings } from '@tabler/icons-react'
import { SignOutDialog } from '@/components/auth/sign-out-dialog'

export function UserMenu({
  label,
  compact,
  onSelect,
}: {
  label: string
  compact: boolean
  onSelect: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  return (
    <>
      <Menu
        position={compact ? 'right-end' : 'top-start'}
        width={compact ? 200 : 'target'}
        shadow="md"
      >
        <Menu.Target>
          <UnstyledButton
            type="button"
            aria-label={`Account menu for ${label}`}
            title={compact ? label : undefined}
            className={`group flex w-full items-center gap-2.5 rounded-sm border border-[#dedee9] bg-white text-left text-ink shadow-xs hover:border-brand focus-visible:outline-2 focus-visible:outline-brand aria-expanded:border-brand aria-expanded:bg-indigo-50 ${compact ? 'justify-center p-1' : 'p-2.5'}`}
          >
            <Avatar
              size={32}
              radius="xs"
              aria-hidden
              className="shrink-0 bg-highlight text-sm font-bold text-ink"
            >
              {label.trim().charAt(0).toUpperCase()}
            </Avatar>
            {!compact && <strong className="min-w-0 flex-1 truncate text-sm">{label}</strong>}
            {!compact && (
              <IconChevronUp
                aria-hidden
                size={16}
                className="shrink-0 text-gray-500 group-aria-expanded:rotate-180"
              />
            )}
          </UnstyledButton>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item
            component={Link}
            to="/account"
            target="_blank"
            rel="noopener noreferrer"
            leftSection={<IconSettings size={16} />}
            onClick={onSelect}
          >
            Account settings
          </Menu.Item>
          <Menu.Item leftSection={<IconLogout size={16} />} onClick={() => setConfirming(true)}>
            Sign out
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
      <SignOutDialog opened={confirming} onClose={() => setConfirming(false)} />
    </>
  )
}
