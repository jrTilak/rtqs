import { notifications } from '@mantine/notifications'
import { Button, TextInput } from '@mantine/core'
import { IconArrowRight } from '@tabler/icons-react'
import { useForm } from '@tanstack/react-form'
import { useSendMagicLink } from '@/api/modules/auth/hooks'
import { Form } from '@/components/ui/form'
import { P } from '@/components/ui/p'
import { loginSchema } from './schema'

type LoginFormProps = {
  invitation?: string
  initialEmail: string
  onRetry?: () => Promise<void>
  onSubmit: (email: string) => Promise<void>
}

const errorToastId = 'magic-link-request-error'

export function LoginForm({ invitation, initialEmail, onRetry, onSubmit }: LoginFormProps) {
  const mutation = useSendMagicLink()
  const form = useForm({
    defaultValues: { email: initialEmail },
    validators: { onBlur: loginSchema, onSubmit: loginSchema },
    onSubmit: async ({ value }) => {
      const email = value.email.trim()
      notifications.hide(errorToastId)
      await onRetry?.()
      mutation.mutate(
        { email, invitation },
        {
          onSuccess: () => onSubmit(email),
          onError: (error) =>
            notifications.show({ id: errorToastId, color: 'red', message: error.message }),
        },
      )
    },
  })

  return (
    <>
      <P className="mt-3.5 mb-7">Enter your email to get a one-time sign-in link.</P>
      <Form form={form} className="grid gap-4.5">
        <form.Field name="email">
          {(field) => (
            <TextInput
              type="email"
              autoComplete="email"
              name={field.name}
              label="Email address"
              classNames={{ label: 'mb-1.5 font-[650]' }}
              required
              placeholder="you@example.com"
              size="md"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.currentTarget.value)}
              error={field.state.meta.isTouched && field.state.meta.errors[0]?.message}
            />
          )}
        </form.Field>
        <Button
          type="submit"
          fullWidth
          size="md"
          loading={mutation.isPending}
          rightSection={<IconArrowRight size={18} aria-hidden="true" />}
        >
          Send magic link
        </Button>
      </Form>
    </>
  )
}
