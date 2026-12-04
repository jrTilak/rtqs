import { QueryClient } from '@tanstack/react-query'
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister'

const cacheKey = 'rtqs-query-cache-v1'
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
    key: cacheKey,
  }),
  dehydrateOptions: { shouldDehydrateMutation: () => false },
}

export function clearAuthCache() {
  queryClient.clear()
  void persistOptions.persister.removeClient()
}

// Cookies are shared across tabs. Drop stale in-memory data in the other tabs too.
window.addEventListener('storage', (event) => {
  if (event.key === cacheKey && event.newValue === null) window.location.reload()
})
