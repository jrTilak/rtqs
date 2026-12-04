import { router } from '@/router'
import { authClient } from './auth-client'

export async function getSession() {
  const { data, error } = await authClient.getSession()
  if (error) throw new Error(error.message ?? 'Couldn’t load the session.')
  return data
}

export async function sendMagicLink({ email }: { email: string }) {
  const result = await authClient.signIn.magicLink({
    email,
    callbackURL: new URL('/', router.origin).href,
    errorCallbackURL: new URL('/auth/login', router.origin).href,
  })
  if (!result.data?.status) {
    throw new Error(
      result.error?.status === 429
        ? 'Too many requests. Wait a moment before trying again.'
        : 'We couldn’t send your sign-in link. Please try again.',
    )
  }
}
