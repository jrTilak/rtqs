import { api } from '@/api'
import { notifications } from '@mantine/notifications'
import { Button, TextInput } from '@mantine/core'
import { IconArrowRight } from '@tabler/icons-react'
import { useForm } from '@tanstack/react-form'
import { Form } from '@/components/ui/form'
import { P } from '@/components/ui/p'
import { loginSchema } from './schema'

type LoginFormProps = {
  after?: string
  initialName: string
  initialEmail: string
  onRetry?: () => Promise<void>
  onSubmit: (email: string, name: string) => Promise<void>
}

const errorToastId = 'magic-link-request-error'

export function LoginForm({ after, initialEmail, initialName, onRetry, onSubmit }: LoginFormProps) {
  const mutation = api.auth.useSignInWithMagicLink()
  const form = useForm({
    defaultValues: { email: initialEmail, name: initialName },
    validators: { onSubmit: loginSchema },
    onSubmit: async ({ value }) => {
      const email = value.email.trim()
      const name = value.name.trim()
      notifications.hide(errorToastId)
      await onRetry?.()
      mutation.mutate(
        { email, name, after },
        {
          onSuccess: () => onSubmit(email, name),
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
        <form.Field name="name" validators={{ onBlur: loginSchema.shape.name }}>
          {(field) => (
            <TextInput
              label="Name"
              required
              error={field.state.meta.isTouched && field.state.meta.errors[0]?.message}
              autoComplete="name"
              name={field.name}
              size="md"
              classNames={{ label: 'mb-1.5 font-[650]' }}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.currentTarget.value)}
            />
          )}
        </form.Field>
        <form.Field name="email" validators={{ onBlur: loginSchema.shape.email }}>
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
