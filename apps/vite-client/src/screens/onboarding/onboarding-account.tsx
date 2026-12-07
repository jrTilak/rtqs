import { useState } from 'react'
import { ActionIcon, UnstyledButton } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { Link } from '@tanstack/react-router'
import { IconCopy, IconLogout, IconUser } from '@tabler/icons-react'
import { SignOutDialog } from '@/components/auth/sign-out-dialog'

export function OnboardingAccount({ email }: { email: string }) {
  const [confirming, setConfirming] = useState(false)

  return (
    <div className="mt-5 border-t border-white/20 pt-4 text-white md:mt-auto">
      {email && (
        <div className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-sm font-medium" title={email}>
            {email}
          </span>
          <ActionIcon
            type="button"
            variant="transparent"
            className="shrink-0 text-white hover:bg-white/15"
            aria-label="Copy email address"
            title="Copy email address"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(email)
                notifications.show({ message: 'Email copied.' })
              } catch {
                notifications.show({ color: 'red', message: 'Couldn’t copy the email address.' })
              }
            }}
          >
            <IconCopy size={16} aria-hidden />
          </ActionIcon>
        </div>
      )}
      <Link
        to="/account"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex min-h-10 items-center justify-center gap-2 rounded-sm bg-white/10 px-3 text-sm font-semibold hover:bg-white/15"
      >
        <IconUser size={16} aria-hidden />
        My account
      </Link>
      <UnstyledButton
        type="button"
        className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-sm border border-white/30 bg-white/5 px-3 py-2 text-sm font-semibold text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        onClick={() => setConfirming(true)}
      >
        <IconLogout size={16} aria-hidden />
        Sign out
      </UnstyledButton>
      <SignOutDialog opened={confirming} onClose={() => setConfirming(false)} />
    </div>
  )
}
