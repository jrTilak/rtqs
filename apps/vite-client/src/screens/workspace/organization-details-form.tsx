import { Button, TextInput } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useForm } from '@tanstack/react-form'
import { useCanUpdateOrganization, useUpdateOrganization } from '@/api/modules/organization/hooks'
import { organizationWithSlugSchema } from '@/components/organization/schema'
import { Form } from '@/components/ui/form'

export function OrganizationDetailsForm({
  organization,
}: {
  organization: { id: string; name: string; slug: string }
}) {
  const permission = useCanUpdateOrganization(organization.id)
  const update = useUpdateOrganization()
  const form = useForm({
    defaultValues: { name: organization.name, slug: organization.slug },
    validators: { onBlur: organizationWithSlugSchema, onSubmit: organizationWithSlugSchema },
    onSubmit: ({ value }) => {
      if (!permission.data || update.isPending) return
      const details = organizationWithSlugSchema.parse(value)
      update.mutate(
        { id: organization.id, ...details },
        {
          onSuccess: () => {
            form.reset(details)
            notifications.show({ message: 'Organization updated.' })
          },
          onError: (error) => notifications.show({ color: 'red', message: error.message }),
        },
      )
    },
  })
  return (
    <Form form={form} className="grid max-w-xl gap-5 px-5 py-6 sm:px-8">
      {(['name', 'slug'] as const).map((key) => (
        <form.Field key={key} name={key}>
          {(field) => (
            <TextInput
              label={key === 'name' ? 'Organization name' : 'Organization slug'}
              name={key}
              value={field.state.value}
              readOnly={!permission.data || update.isPending}
              onChange={(event) => field.handleChange(event.currentTarget.value)}
              onBlur={field.handleBlur}
              error={field.state.meta.isTouched && field.state.meta.errors[0]?.message}
            />
          )}
        </form.Field>
      ))}
      {permission.isError && (
        <div>
          <p role="alert">{permission.error.message}</p>
          <Button variant="default" mt="xs" onClick={() => void permission.refetch()}>
            Try again
          </Button>
        </div>
      )}
      {permission.data && (
        <form.Subscribe
          selector={({ values }) =>
            values.name.trim() === organization.name && values.slug.trim() === organization.slug
          }
        >
          {(unchanged) => (
            <Button
              type="submit"
              className="justify-self-start"
              disabled={unchanged}
              loading={update.isPending}
            >
              Save changes
            </Button>
          )}
        </form.Subscribe>
      )}
    </Form>
  )
}
