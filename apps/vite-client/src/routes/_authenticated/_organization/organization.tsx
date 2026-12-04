import { z } from 'zod'
import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { OrganizationScreen } from '@/screens/workspace/organization-screen'

export const Route = createFileRoute('/_authenticated/_organization/organization')({
  validateSearch: z.object({
    gmail: z.literal('failed').optional().catch(undefined),
    tab: z.enum(['info', 'connections', 'danger']).default('info').catch('info'),
  }),
  search: { middlewares: [stripSearchParams({ tab: 'info' })] },
  component: OrganizationScreen,
})
