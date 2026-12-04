import { createFileRoute, stripSearchParams } from '@tanstack/react-router'

import { membersSearchSchema } from '@/screens/members/search-schema'
import { MembersScreen } from '@/screens/members/members-screen'

export const Route = createFileRoute('/_authenticated/_organization/members')({
  validateSearch: membersSearchSchema,
  search: { middlewares: [stripSearchParams(membersSearchSchema.parse({}))] },
  component: MembersScreen,
})
