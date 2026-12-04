import { z } from 'zod'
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

function signInCallbacks(invitation?: string) {
  const callback = new URL('/?signedIn=1', router.origin)
  const failure = new URL('/auth/login', router.origin)
  if (invitation) {
    callback.searchParams.set('invitation', invitation)
    failure.searchParams.set('invitation', invitation)
  }
  return { callbackURL: callback.href, errorCallbackURL: failure.href }
}

export async function signInWithGoogle(invitation?: string) {
  const { error } = await authClient.signIn.social({
    provider: 'google',
    ...signInCallbacks(invitation),
  })
  if (error) throw new Error('Google sign-in is unavailable. Try again or use a magic link.')
}

export async function sendMagicLink({ email, invitation }: { email: string; invitation?: string }) {
  const result = await authClient.signIn.magicLink({ email, ...signInCallbacks(invitation) })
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

const googleConnectionSchema = z.object({
  enabled: z.boolean(),
  accounts: z.array(z.object({ id: z.string() })),
})

export async function getGoogleConnection() {
  const response = await fetch('/api/account/connections/google')
  if (!response.ok) throw new Error('Couldn’t load your Google connection.')
  return googleConnectionSchema.parse(await response.json())
}

export async function connectGoogle() {
  const callbackURL = new URL('/account', router.origin).href
  const { error } = await authClient.linkSocial({
    provider: 'google',
    callbackURL,
    errorCallbackURL: callbackURL,
  })
  if (error) throw new Error(error.message || 'Couldn’t connect Google.')
}

export async function disconnectGoogle(accountId: string) {
  const { error } = await authClient.unlinkAccount({ accountId })
  if (error) throw new Error(error.message || 'Couldn’t disconnect Google.')
}
