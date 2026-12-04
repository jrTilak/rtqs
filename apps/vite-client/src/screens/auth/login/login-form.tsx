import { notifications } from '@mantine/notifications'
import { Button, Divider, TextInput } from '@mantine/core'
import { IconArrowRight } from '@tabler/icons-react'
import { useForm } from '@tanstack/react-form'
import { useSendMagicLink, useSignInWithGoogle } from '@/api/modules/auth/hooks'
import { Form } from '@/components/ui/form'
import { loginSchema } from './schema'

type LoginFormProps = {
  invitation?: string
  initialEmail: string
  onRetry?: () => Promise<void>
  onSubmit: (email: string) => Promise<void>
}

const errorToastId = 'magic-link-request-error'

export function LoginForm({ invitation, initialEmail, onRetry, onSubmit }: LoginFormProps) {
  const google = useSignInWithGoogle()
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
      <Button
        type="button"
        variant="default"
        size="md"
        fullWidth
        mt="lg"
        leftSection={<img src="/google.svg" width={18} height={18} alt="" />}
        loading={google.isPending}
        disabled={mutation.isPending}
        onClick={async () => {
          await onRetry?.()
          google.mutate(invitation, {
            onError: (error) => notifications.show({ color: 'red', message: error.message }),
          })
        }}
      >
        Continue with Google
      </Button>
      <Divider label="or" my="md" />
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
          disabled={google.isPending}
          rightSection={<IconArrowRight size={18} aria-hidden="true" />}
        >
          Send magic link
        </Button>
      </Form>
    </>
  )
}
