import { QueryClient } from '@tanstack/react-query'
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister'

const cacheLifetime = 24 * 60 * 60 * 1000

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { gcTime: cacheLifetime },
    mutations: { retry: false },
  },
})

export const persistOptions = {
  maxAge: cacheLifetime,
  persister: createSyncStoragePersister({
    storage: window.localStorage,
    key: 'rtqs-query-cache-v1',
  }),
  dehydrateOptions: { shouldDehydrateMutation: () => false },
}
