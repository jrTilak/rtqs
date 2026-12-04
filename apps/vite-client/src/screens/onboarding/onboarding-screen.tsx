import { Button, TextInput } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useForm } from '@tanstack/react-form'
import { useCreateOrganization } from '@/api/modules/organization/hooks'
import { Form } from '@/components/ui/form'
import { P } from '@/components/ui/p'

import { organizationSchema } from './schema'

export function OnboardingScreen() {
  const create = useCreateOrganization()
  const form = useForm({
    defaultValues: { name: 'My organization' },
    validators: { onBlur: organizationSchema, onSubmit: organizationSchema },
    onSubmit: ({ value }) => {
      if (create.isPending) return
      create.mutate(
        { name: value.name.trim() },
        {
          onError: (error) => notifications.show({ color: 'red', message: error.message }),
        },
      )
    },
  })

  return (
    <main className="grid min-h-svh place-items-center p-5">
      <section className="w-full max-w-md rounded-3xl border border-indigo-100 bg-white p-8 shadow-sm sm:p-10">
        <img src={`${import.meta.env.BASE_URL}rtqs-logo.svg`} width="40" height="40" alt="RTQS" />
        <h1 className="mt-6 text-3xl font-bold tracking-tight">Create your organization</h1>
        <P className="mt-3 mb-7">Give your team a place to organize quizzes and invite members.</P>
        <Form form={form} className="grid gap-5">
          <form.Field name="name">
            {(field) => (
              <TextInput
                label="Organization name"
                name={field.name}
                autoComplete="organization"
                required
                size="md"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.currentTarget.value)}
                error={field.state.meta.isTouched && field.state.meta.errors[0]?.message}
              />
            )}
          </form.Field>
          <Button type="submit" size="md" loading={create.isPending}>
            Create organization
          </Button>
        </Form>
      </section>
    </main>
  )
}
