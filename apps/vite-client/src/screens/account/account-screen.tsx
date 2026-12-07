import { useState } from 'react'
import { Avatar, Badge, Button, Tabs } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { IconArrowLeft, IconCircleCheck, IconClock, IconLogout, IconMail, IconUser } from '@tabler/icons-react'
import { api } from '@/api'
import { SignOutDialog } from '@/components/auth/sign-out-dialog'
import { PendingUserInvitations } from '@/screens/invitations/pending-user-invitations'
import { AccountNameForm } from './account-name-form'

export function AccountScreen() {
  const session = useQuery(api.auth.getSessionQueryOptions())
  const organizations = useQuery(api.organization.listOrganizationsQueryOptions())
  const invitations = useQuery(api.members.listUserInvitationsQueryOptions())
  const { tab } = useSearch({ from: '/_authenticated/account' })
  const navigate = useNavigate({ from: '/account' })
  const [signingOut, setSigningOut] = useState(false)
  const profile = session.data?.user
  if (!profile) return null

  return (
    <main className="min-h-svh bg-cloud px-4 py-8 text-ink sm:py-12">
      <title>My account · RTQS</title>
      <div className="mx-auto max-w-2xl">
        {organizations.isSuccess && organizations.data.length > 0 && (
          <Link to="/" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline">
            <IconArrowLeft size={16} aria-hidden /> Back to workspace
          </Link>
        )}
        <h1 className="mb-6 text-3xl font-bold tracking-tight">My account</h1>
        <Tabs value={tab} keepMounted={false}
          onChange={(value) => {
            if (value === 'profile' || value === 'invitations') {
              void navigate({ search: { tab: value }, resetScroll: false })
            }
          }}
          className="overflow-hidden rounded-sm border border-gray-200 bg-white shadow-xs"
          classNames={{
            list: 'gap-6 border-b border-gray-200 px-5 before:hidden sm:px-8',
            tab: 'mb-0 rounded-none border-b-2 border-transparent px-0.5 py-4 text-sm font-semibold text-gray-600 hover:bg-transparent hover:text-ink data-[active]:border-brand data-[active]:text-brand',
            panel: 'p-5 sm:p-8',
          }}
        >
          <Tabs.List aria-label="Account settings">
            <Tabs.Tab value="profile" leftSection={<IconUser size={17} aria-hidden />}>Profile</Tabs.Tab>
            <Tabs.Tab value="invitations" leftSection={<IconMail size={17} aria-hidden />}>
              Invitations{invitations.data?.length ? ` (${invitations.data.length})` : ''}
            </Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="profile">
            <div className="mb-6 flex items-center gap-4">
              <Avatar name={profile.name || profile.email} src={profile.image} color="indigo" size={48} radius="xs" />
              <div className="min-w-0">
                <h2 className="wrap-anywhere text-xl font-semibold">{profile.name || profile.email}</h2>
                <p className="text-sm text-gray-600">Member since {new Date(profile.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</p>
              </div>
            </div>
            <AccountNameForm name={profile.name} />
            <div className="mt-6 border-t border-gray-200 pt-5">
              <h3 className="text-sm font-semibold">Sign-in email</h3>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="wrap-anywhere">{profile.email}</span>
                <Badge
                  variant="light"
                  radius="sm"
                  color={profile.emailVerified ? 'teal' : 'gray'}
                  className="shrink-0 normal-case tracking-normal"
                  leftSection={profile.emailVerified
                    ? <IconCircleCheck size={13} aria-hidden />
                    : <IconClock size={13} aria-hidden />}
                >
                  {profile.emailVerified ? 'Verified' : 'Unverified'}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-gray-600">Your sign-in links are sent here.</p>
            </div>
          </Tabs.Panel>
          <Tabs.Panel value="invitations"><PendingUserInvitations /></Tabs.Panel>
        </Tabs>
        {tab === 'profile' && (
          <div className="mt-5 flex justify-end">
            <Button
              color="red"
              variant="light"
              className="min-w-36"
              leftSection={<IconLogout size={16} aria-hidden />}
              onClick={() => setSigningOut(true)}
            >
              Sign out
            </Button>
          </div>
        )}
        <SignOutDialog opened={signingOut} onClose={() => setSigningOut(false)} />
      </div>
    </main>
  )
}
