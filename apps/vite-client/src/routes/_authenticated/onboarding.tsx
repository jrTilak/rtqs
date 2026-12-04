import { createFileRoute } from '@tanstack/react-router'
import { OnboardingScreen } from '@/screens/onboarding/onboarding-screen'

export const Route = createFileRoute('/_authenticated/onboarding')({ component: OnboardingScreen })
