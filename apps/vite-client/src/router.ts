import { QueryClient } from '@tanstack/react-query'
import { createRouter } from '@tanstack/react-router'
import { routeTree } from '@/routeTree.gen'

export const queryClient = new QueryClient({
  defaultOptions: { mutations: { retry: false } },
})

export const router = createRouter({
  routeTree,
  context: { queryClient },
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }

  interface HistoryState {
    login?: { step: 'edit' | 'check-email'; email: string }
  }
}
