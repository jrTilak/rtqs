import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/invitations/$invitationId')({
  beforeLoad: ({ params }) => {
    throw redirect({ to: '/invitation/org/$invitationId', params, replace: true })
  },
})
