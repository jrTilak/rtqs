import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { LoginScreen } from '@/screens/auth/login/login-screen'

export const Route = createFileRoute('/auth/login')({
  validateSearch: z.object({
    after: z.string().optional().catch(undefined),
    email: z.string().optional().catch(undefined),
    name: z.string().optional().catch(undefined),
    error: z.string().optional().catch(undefined),
  }),
  component: LoginScreen,
})
