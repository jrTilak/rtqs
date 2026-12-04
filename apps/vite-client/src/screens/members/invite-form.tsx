import { DialogActions } from '@/components/ui/dialog-actions'
import { Button, TextInput } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { useInviteMember } from '@/api/modules/members/hooks'
import type { MemberRole } from '@/api/modules/members/lib'
import { Form } from '@/components/ui/form'
import { useGmailConnections } from '@/api/modules/connections/hooks'
import { MailConnectionNotice } from './mail-connection-notice'
import { RoleInput } from './role-input'

const emailSchema = z.string().trim().pipe(z.email('Enter a valid email address.'))

export function InviteForm({
  id,
  owner,
  onClose,
  onInvited,
}: {
  id: string
  owner: boolean
  onClose: () => void
  onInvited: () => void
}) {
  const connections = useGmailConnections(id)
  const invite = useInviteMember(id)
  const form = useForm({
    defaultValues: { email: '', role: 'member' as MemberRole },
    onSubmit: ({ value }) =>
      invite.mutate(
        { email: value.email.trim(), role: value.role },
        {
          onSuccess: () => {
            notifications.show({ message: 'Invitation sent.' })
            onInvited()
          },
          onError: (error) => notifications.show({ color: 'red', message: error.message }),
        },
      ),
  })
  if (connections.isError)
    return (
      <Button variant="default" onClick={() => void connections.refetch()}>
        Retry loading mail connections
      </Button>
    )
  if (!connections.data) return <p role="status">Checking mail connections…</p>
  if (!connections.data.accounts.length || invite.error?.cause === 'GMAIL_CONNECTION_REQUIRED')
    return <MailConnectionNotice />
  if (invite.error?.cause === 'GMAIL_DELIVERY_FAILED')
    return <MailConnectionNotice deliveryFailed />
  return (
    <Form form={form} className="grid gap-5">
      <form.Field name="email" validators={{ onSubmit: emailSchema, onBlur: emailSchema }}>
        {(field) => (
          <TextInput
            required
            size="md"
            type="email"
            label="Email address"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.currentTarget.value)}
            error={field.state.meta.errors[0]?.message}
          />
        )}
      </form.Field>
      <form.Field name="role">
        {(field) => (
          <RoleInput owner={owner} value={field.state.value} onChange={field.handleChange} />
        )}
      </form.Field>
      <DialogActions onCancel={onClose} busy={invite.isPending}>
        <Button type="submit" loading={invite.isPending}>
          Send invitation
        </Button>
      </DialogActions>
    </Form>
  )
}
