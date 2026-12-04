import { useState } from 'react'
import { Button, TextInput } from '@mantine/core'
import { IconArrowRight } from '@tabler/icons-react'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { authClient } from '@/lib/auth-client'
import { Form } from '@/components/ui/form'
import { P } from '@/components/ui/p'

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .pipe(z.email({ error: 'Enter a valid email address.' })),
})

type LoginFormProps = {
  initialEmail: string
  onSubmit: (email: string) => Promise<void>
}

export function LoginForm({ initialEmail, onSubmit }: LoginFormProps) {
  const [error, setError] = useState(() =>
    new URLSearchParams(window.location.search).has('error')
      ? 'This sign-in link is invalid or has expired. Request a new link.'
      : '',
  )
  const form = useForm({
    defaultValues: { email: initialEmail },
    validators: { onChange: loginSchema },
    onSubmit: async ({ value }) => {
      setError('')
      const email = value.email.trim()
      const callbackURL = new URL('/auth/login', window.location.origin).href
      try {
        const result = await authClient.signIn.magicLink({
          email,
          callbackURL,
          errorCallbackURL: callbackURL,
        })
        if (!result.data?.status) {
          setError(
            result.error?.status === 429
              ? 'Too many requests. Wait a moment before trying again.'
              : 'We couldn’t send your sign-in link. Please try again.',
          )
          return
        }
      } catch {
        setError('We couldn’t reach the server. Please try again.')
        return
      }
      await onSubmit(email)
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
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(loading) => (
            <Button
              type="submit"
              fullWidth
              size="md"
              loading={loading}
              rightSection={<IconArrowRight size={18} aria-hidden="true" />}
            >
              Send magic link
            </Button>
          )}
        </form.Subscribe>
      </Form>
    </>
  )
}
