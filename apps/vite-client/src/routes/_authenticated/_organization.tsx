import { createFileRoute } from '@tanstack/react-router'
import { OrganizationLayout } from '@/screens/layouts/organization-layout'

export const Route = createFileRoute('/_authenticated/_organization')({
  component: OrganizationLayout,
})
