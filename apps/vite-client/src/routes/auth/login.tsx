import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { LoginScreen } from '@/screens/auth/login/login-screen'

export const Route = createFileRoute('/auth/login')({
  validateSearch: z.object({
    error: z.string().optional().catch(undefined),
    invitation: z.string().optional().catch(undefined),
  }),
  component: LoginScreen,
})
