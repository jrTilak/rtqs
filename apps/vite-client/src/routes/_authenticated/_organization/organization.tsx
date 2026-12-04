import { createFileRoute } from '@tanstack/react-router'
import { OrganizationScreen } from '@/screens/workspace/organization-screen'

export const Route = createFileRoute('/_authenticated/_organization/organization')({
  component: OrganizationScreen,
})
