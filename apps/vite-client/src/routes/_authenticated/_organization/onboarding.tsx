import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { z } from 'zod'
import { OnboardingScreen } from '@/screens/onboarding/onboarding-screen'

export const Route = createFileRoute('/_authenticated/_organization/onboarding')({
  validateSearch: z.object({
    tab: z.enum(['new', 'invitations']).default('new').catch('new'),
  }),
  search: { middlewares: [stripSearchParams({ tab: 'new' })] },
  component: OnboardingScreen,
})
