import { Button, TextInput } from '@mantine/core'
import { IconArrowRight } from '@tabler/icons-react'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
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
  const form = useForm({
    defaultValues: { email: initialEmail },
    validators: { onChange: loginSchema },
    onSubmit: ({ value }) => onSubmit(value.email.trim()),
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
        <Button type="submit" fullWidth size="md" rightSection={<IconArrowRight size={18} aria-hidden="true" />}>
          Send magic link
        </Button>
      </Form>
    </>
  )
}
