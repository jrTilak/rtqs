import { clearAuthCache, queryClient } from '@/api/query-client'
import { queryKeys } from '@/api/query-keys'
import { router } from '@/router'
import { authClient } from './auth-client'

export async function getSession() {
  const { data, error } = await authClient.getSession()
  if (error) throw new Error(error.message ?? 'Couldn’t load the session.')
  const session = data
    ? {
        id: data.session.id,
        expiresAt: new Date(data.session.expiresAt).getTime(),
        activeOrganizationId: data.session.activeOrganizationId ?? null,
        userLabel: data.user.name || data.user.email,
        profile: {
          name: data.user.name,
          email: data.user.email,
          emailVerified: data.user.emailVerified,
          createdAt: new Date(data.user.createdAt).getTime(),
        },
      }
    : null
  const cached = queryClient.getQueryData<typeof session>(queryKeys.auth.session())
  if (cached !== undefined && cached?.id !== session?.id) {
    clearAuthCache()
    window.location.reload()
  }
  return session
}

export async function sendMagicLink({ email, invitation }: { email: string; invitation?: string }) {
  const callback = new URL('/?signedIn=1', router.origin)
  const failure = new URL('/auth/login', router.origin)
  if (invitation) {
    callback.searchParams.set('invitation', invitation)
    failure.searchParams.set('invitation', invitation)
  }
  const result = await authClient.signIn.magicLink({
    email,
    callbackURL: callback.href,
    errorCallbackURL: failure.href,
  })
  if (!result.data?.status) {
    throw new Error(
      result.error?.status === 429
        ? 'Too many requests. Wait a moment before trying again.'
        : 'We couldn’t send your sign-in link. Please try again.',
    )
  }
}

export async function updateName(name: string) {
  const { error } = await authClient.updateUser({ name })
  if (error) throw new Error(error.message || 'Couldn’t update your name.')
}

export async function signOut(invitation?: string) {
  const { error } = await authClient.signOut()
  if (error) throw new Error(error.message ?? 'Couldn’t sign out.')
  clearAuthCache()
  await router.navigate({
    to: '/auth/login',
    search: { invitation },
    replace: true,
    reloadDocument: true,
  })
}
