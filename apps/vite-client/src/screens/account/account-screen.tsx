import { Link, useSearch } from '@tanstack/react-router'
import { IconArrowLeft } from '@tabler/icons-react'
import { Button } from '@mantine/core'
import { useSession } from '@/api/modules/auth/hooks'
import { GoogleConnection } from './google-connection'
import { AccountNameForm } from './account-name-form'

export function AccountScreen() {
  const session = useSession()
  const { error } = useSearch({ from: '/_authenticated/account' })
  const profile = session.data?.profile
  return (
    <main className="mx-auto max-w-3xl px-5 py-8 text-ink sm:px-8">
      <title>Account settings · RTQS</title>
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
      >
        <IconArrowLeft size={16} aria-hidden />
        Back to workspace
      </Link>
      <h1 className="mt-6 text-2xl font-bold tracking-tight">Account settings</h1>
      {profile ? (
        <section className="mt-6 max-w-lg rounded-sm border border-gray-200 p-5 sm:p-6">
          <AccountNameForm name={profile.name} />
          <dl className="mt-6 grid gap-4 border-t border-gray-200 pt-5">
            <div>
              <dt className="text-sm font-medium text-gray-600">Email address</dt>
              <dd className="flex flex-wrap items-center gap-2">
                <span className="wrap-anywhere">{profile.email}</span>
                <span className="text-xs text-gray-600">
                  {profile.emailVerified ? 'Verified' : 'Unverified'}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-600">Member since</dt>
              <dd>
                {new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(
                  profile.createdAt,
                )}
              </dd>
            </div>
          </dl>
        </section>
      ) : session.isError ? (
        <div className="mt-6">
          <p role="alert">Couldn’t load your profile.</p>
          <Button mt="sm" onClick={() => void session.refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <p role="status" className="mt-6">
          Loading your profile…
        </p>
      )}
      {profile && (
        <section aria-labelledby="connected-accounts" className="mt-6 max-w-lg">
          <h2 id="connected-accounts" className="mb-3 text-lg font-semibold">
            Connected accounts
          </h2>
          <GoogleConnection callbackError={error} />
        </section>
      )}
    </main>
  )
}
