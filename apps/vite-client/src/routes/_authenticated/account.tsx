import { z } from 'zod'
import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { AccountScreen } from '@/screens/account/account-screen'

export const Route = createFileRoute('/_authenticated/account')({
  validateSearch: z.object({ tab: z.enum(['profile', 'invitations']).default('profile').catch('profile') }),
  search: { middlewares: [stripSearchParams({ tab: 'profile' })] },
  component: AccountScreen,
})
