import { Button, TextInput } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { useUpdateName } from '@/api/modules/auth/hooks'
import { Form } from '@/components/ui/form'

const nameSchema = z.string().trim().min(1, 'Enter your name.')

export function AccountNameForm({ name }: { name: string }) {
  const update = useUpdateName()
  const form = useForm({
    defaultValues: { name },
    onSubmit: ({ value }) => {
      update.mutate(value.name.trim(), {
        onSuccess: () => {
          form.reset({ name: value.name.trim() })
          notifications.show({ message: 'Name updated.' })
        },
        onError: (error) => notifications.show({ color: 'red', message: error.message }),
      })
    },
  })

  return (
    <Form form={form} className="grid gap-4">
      <form.Field name="name" validators={{ onBlur: nameSchema, onSubmit: nameSchema }}>
        {(field) => (
          <TextInput
            label="Name"
            name="name"
            autoComplete="name"
            required
            disabled={update.isPending}
            value={field.state.value}
            onChange={(event) => field.handleChange(event.currentTarget.value)}
            onBlur={field.handleBlur}
            error={field.state.meta.errors[0]?.message}
          />
        )}
      </form.Field>
      <form.Subscribe selector={(state) => state.values.name.trim() === name}>
        {(unchanged) => (
          <Button
            className="justify-self-start"
            type="submit"
            disabled={unchanged}
            loading={update.isPending}
          >
            Save name
          </Button>
        )}
      </form.Subscribe>
    </Form>
  )
}
