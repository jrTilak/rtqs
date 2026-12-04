import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Notifications } from '@mantine/notifications'
import { MantineProvider } from '@mantine/core'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { clearAuthCache, persistOptions, queryClient } from '@/api/query-client'
import { RouterProvider } from '@tanstack/react-router'
import { router } from '@/router'
import '@fontsource-variable/dm-sans'
import { cssVariablesResolver, theme } from '@/theme'
import './styles.css'

// A verified magic link starts a new session. Reset before restoring persisted queries.
if (
  router.history.location.pathname === '/' &&
  new URLSearchParams(router.history.location.search).get('signedIn') === '1'
) {
  clearAuthCache()
  const invitation = new URLSearchParams(router.history.location.search).get('invitation')
  router.history.replace(invitation ? `/invitations/${encodeURIComponent(invitation)}` : '/')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider
      theme={theme}
      forceColorScheme="light"
      cssVariablesResolver={cssVariablesResolver}
    >
      <Notifications position="top-right" />
      <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
        <RouterProvider router={router} />
      </PersistQueryClientProvider>
    </MantineProvider>
  </StrictMode>,
)
