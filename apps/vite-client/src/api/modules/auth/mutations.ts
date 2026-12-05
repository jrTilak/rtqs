import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/api/query-keys'
import { clearSessionQueries } from '@/api/query-client'
import { loginDestination } from '@/lib/login-destination'
import { router } from '@/router'
import { authClient } from './auth-client'

export function useSignInWithMagicLink() {
  return useMutation({
    mutationFn: async ({
      after,
      ...input
    }: Required<Pick<Parameters<typeof authClient.signIn.magicLink>[0], 'email' | 'name'>> & {
      after?: string
    }) => {
      const destination = loginDestination(after, router.origin)
      const failure = new URL('/auth/login', router.origin)
      if (after) {
        failure.searchParams.set(
          'after',
          destination.pathname + destination.search + destination.hash,
        )
      }
      const { data, error } = await authClient.signIn.magicLink({
        ...input,
        callbackURL: destination.href,
        errorCallbackURL: failure.href,
      })
      if (error) throw new Error(error.message || error.code)
      return data
    },
  })
}

export function useUpdateUser() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (
      input: Pick<NonNullable<Parameters<typeof authClient.updateUser>[0]>, 'name'>,
    ) => {
      const { data, error } = await authClient.updateUser(input)
      if (error) throw new Error(error.message || error.code)
      return data
    },
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.auth.session() }),
  })
}

export function useSignOut() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await authClient.signOut()
      if (error) throw new Error(error.message || error.code)
      return data
    },
    onSuccess: async () => {
      await clearSessionQueries(client)
      await router.navigate({
        to: '/auth/login',
        replace: true,
        reloadDocument: true,
      })
    },
  })
}
