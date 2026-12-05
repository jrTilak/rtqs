import { useQuery } from '@tanstack/react-query'
import { api } from '@/api'
import { Button, TextInput } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useForm } from '@tanstack/react-form'
import { organizationWithSlugSchema } from '@/components/organization/schema'
import { Form } from '@/components/ui/form'

export function OrganizationDetailsForm({
  organization,
}: {
  organization: { id: string; name: string; slug: string }
}) {
  const permission = useQuery(
    api.organization.hasPermissionQueryOptions({
      organizationId: organization.id,
      permissions: { organization: ['update'] },
    }),
  )
  const editable = permission.data === true && !permission.isError
  const update = api.organization.useUpdateOrganization()
  const form = useForm({
    defaultValues: { name: organization.name, slug: organization.slug },
    validators: { onBlur: organizationWithSlugSchema, onSubmit: organizationWithSlugSchema },
    onSubmit: ({ value }) => {
      if (!editable || update.isPending) return
      const details = organizationWithSlugSchema.parse(value)
      update.mutate(
        { organizationId: organization.id, data: details },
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
    <Form form={form}>
      <div className="divide-y divide-gray-100 px-5 py-1 sm:px-8 sm:py-2">
        {(['name', 'slug'] as const).map((key) => (
          <form.Field key={key} name={key}>
            {(field) => (
              <TextInput
                size="md"
                classNames={{
                  root: 'grid min-w-0 gap-2 py-5 sm:grid-cols-[minmax(9rem,2fr)_minmax(0,3fr)] sm:items-baseline sm:gap-x-6 sm:gap-y-1 sm:py-6',
                  label: 'text-sm font-semibold text-ink',
                  input: 'text-sm read-only:bg-cloud',
                  error: 'sm:col-start-2',
                }}
                label={key === 'name' ? 'Organization name' : 'Organization slug'}
                name={key}
                value={field.state.value}
                readOnly={!editable || update.isPending}
                onChange={(event) => field.handleChange(event.currentTarget.value)}
                onBlur={field.handleBlur}
                error={field.state.meta.isTouched && field.state.meta.errors[0]?.message}
              />
            )}
          </form.Field>
        ))}
      </div>
      {permission.isError && (
        <div className="px-5 pb-5 sm:px-8">
          <p role="alert">{permission.error.message}</p>
          <Button variant="default" mt="xs" onClick={() => void permission.refetch()}>
            Try again
          </Button>
        </div>
      )}
      {editable && (
        <footer className="flex justify-end border-t border-gray-200 bg-cloud px-5 py-4 sm:px-8">
          <form.Subscribe
            selector={({ values }) =>
              values.name.trim() === organization.name && values.slug.trim() === organization.slug
            }
          >
            {(unchanged) => (
              <Button type="submit" disabled={unchanged} loading={update.isPending}>
                Save changes
              </Button>
            )}
          </form.Subscribe>
        </footer>
      )}
    </Form>
  )
}
