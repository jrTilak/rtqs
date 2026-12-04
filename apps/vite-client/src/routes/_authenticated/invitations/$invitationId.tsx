import { createFileRoute } from '@tanstack/react-router'
import { InvitationScreen } from '@/screens/invitations/invitation-screen'

export const Route = createFileRoute('/_authenticated/invitations/$invitationId')({
  component: InvitationScreen,
})
