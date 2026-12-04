import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/api/query-keys'
import { connectGmail, listGmail, updateGmail } from './lib'

export function useGmailConnections(id: string) {
  return useQuery({ queryKey: queryKeys.connections.gmail(id), queryFn: () => listGmail(id) })
}

export function useConnectGmail(id: string) {
  return useMutation({ mutationFn: () => connectGmail(id) })
}

export function useUpdateGmail(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ accountId, action }: { accountId: string; action: 'primary' | 'disconnect' }) =>
      updateGmail(id, accountId, action),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.connections.gmail(id) }),
  })
}
