import { QueryClient } from '@tanstack/react-query'
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'

/** A package version bump starts a fresh query cache. */
const cachePrefix = import.meta.env.QUERY_CACHE_PREFIX
const cacheKey = `${cachePrefix}${import.meta.env.CLIENT_VERSION}`

for (const key of Object.keys(window.localStorage)) {
  if (key === 'rtqs-query-cache-v1' || (key.startsWith(cachePrefix) && key !== cacheKey)) {
    window.localStorage.removeItem(key)
  }
}

/** One day in milliseconds for inactive queries in memory and saved snapshots on disk. */
const cacheLifetime = 24 * 60 * 60 * 1000

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { gcTime: cacheLifetime },
    mutations: { retry: false },
  },
})

export const persistOptions = {
  buster: 'better-auth-session',
  maxAge: cacheLifetime,
  persister: createAsyncStoragePersister({
    storage: window.localStorage,
    key: cacheKey,
  }),
  dehydrateOptions: { shouldDehydrateMutation: () => false },
}

/** Clears live and persisted queries when the authenticated session changes. */
export async function clearSessionQueries(client: QueryClient) {
  client.clear()
  await persistOptions.persister.removeClient()
}

/** Cookies are shared across tabs. Drop stale in-memory data in the other tabs too. */
window.addEventListener('storage', (event) => {
  if (event.key === cacheKey && event.newValue === null) window.location.reload()
})
