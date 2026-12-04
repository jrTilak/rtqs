import { createFileRoute, redirect } from '@tanstack/react-router'
import { queryKeys } from '@/api/query-keys'
import { HomeScreen } from '@/screens/home/home-screen'

export const Route = createFileRoute('/')({
  beforeLoad: async ({ context }) => {
    const { getSession } = await import('@/api/modules/auth/lib')
    const session = await context.queryClient.fetchQuery({
      queryKey: queryKeys.auth.session(),
      queryFn: getSession,
    }).catch(() => {
      throw redirect({ to: '/auth/login', search: { error: 'session_unavailable' }, replace: true })
    })
    if (!session) throw redirect({ to: '/auth/login', replace: true })
  },
  component: HomeScreen,
})
