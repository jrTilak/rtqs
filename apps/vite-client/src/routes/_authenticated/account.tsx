import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { AccountScreen } from '@/screens/account/account-screen'

export const Route = createFileRoute('/_authenticated/account')({
  validateSearch: z.object({ error: z.string().optional().catch(undefined) }),
  component: AccountScreen,
})
