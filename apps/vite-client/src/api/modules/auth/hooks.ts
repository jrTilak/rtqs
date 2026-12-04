import { useMutation, useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/api/query-keys'
import { getSession, sendMagicLink } from './lib'

export function useSession() {
  return useQuery({ queryKey: queryKeys.auth.session(), queryFn: getSession })
}

export function useSendMagicLink() {
  return useMutation({ mutationFn: sendMagicLink })
}
