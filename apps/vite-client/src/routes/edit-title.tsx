import { Anchor, Button, Group, Stack, TextInput, Title } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { z } from 'zod'
import { usePageStore } from '@/store'

const titleSchema = z.string().trim().min(1, 'Enter a title.').max(80, 'Use 80 characters or fewer.')

export const Route = createFileRoute('/edit-title')({ component: EditTitlePage })

function EditTitlePage() {
  const { title, setTitle } = usePageStore()
  const navigate = useNavigate()
  const form = useForm({
    defaultValues: { title },
    onSubmit: async ({ value }) => {
      setTitle(value.title.trim())
      await navigate({ to: '/' })
    },
  })

  return (
    <form onSubmit={(event) => {
      event.preventDefault()
      void form.handleSubmit()
    }}>
      <Stack>
        <Title>Edit title</Title>
        <form.Field name="title" validators={{ onChange: titleSchema }}>
          {(field) => (
            <TextInput
              label="Page title"
              name={field.name}
              value={field.state.value}
              onChange={(event) => field.handleChange(event.currentTarget.value)}
              onBlur={field.handleBlur}
              error={field.state.meta.errors[0]?.message}
            />
          )}
        </form.Field>
        <Group>
          <Button type="submit">Save</Button>
          <Anchor component={Link} to="/">Cancel</Anchor>
        </Group>
      </Stack>
    </form>
  )
}
