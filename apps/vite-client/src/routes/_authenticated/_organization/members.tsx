import { createFileRoute } from '@tanstack/react-router'

import { MembersScreen } from '@/screens/members/members-screen'

export const Route = createFileRoute('/_authenticated/_organization/members')({
  component: MembersScreen,
})
