import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/api/query-keys'
import { clearSessionQueries } from '@/api/query-client'
import type { InvitationId } from '@/api/modules/members/lib'
import { router } from '@/router'
import { authClient } from './auth-client'

export function useSignInWithMagicLink() {
  return useMutation({
    mutationFn: async (
      input: Pick<Parameters<typeof authClient.signIn.magicLink>[0], 'email' | 'name'>,
    ) => {
      const { data, error } = await authClient.signIn.magicLink({
        ...input,
        callbackURL: new URL('/', router.origin).href,
        errorCallbackURL: new URL('/auth/login', router.origin).href,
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

export function useSignOut(invitation?: InvitationId) {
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
        search: { invitation },
        replace: true,
        reloadDocument: true,
      })
    },
  })
}
