import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/api/query-keys'
import { getSession, sendMagicLink, signOut, updateName } from './lib'

export function useSession() {
  return useQuery({
    queryKey: queryKeys.auth.session(),
    queryFn: getSession,
    select: (session) => (session && session.expiresAt > Date.now() ? session : null),
  })
}

export function useSendMagicLink() {
  return useMutation({ mutationFn: sendMagicLink })
}

export function useUpdateName() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: updateName,
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.auth.session() }),
  })
}

export function useSignOut() {
  return useMutation({ mutationFn: signOut })
}
