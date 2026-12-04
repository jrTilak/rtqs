import { useRef } from 'react'
import { Button, TextInput } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useForm } from '@tanstack/react-form'
import { useCreateOrganization } from '@/api/modules/organization/hooks'
import { slugFromOrganizationName } from '@/api/modules/organization/lib'
import { Form } from '@/components/ui/form'

import { organizationSchema, organizationWithSlugSchema } from './schema'

export function CreateOrganizationForm({
  withSlug = false,
  onCancel,
  onCreated,
}: {
  withSlug?: boolean
  onCancel?: () => void
  onCreated?: () => void
}) {
  const create = useCreateOrganization()
  const hasCustomSlug = useRef(false)
  const schema = withSlug ? organizationWithSlugSchema : organizationSchema
  const form = useForm({
    defaultValues: { name: withSlug ? '' : 'My organization', slug: '' },
    validators: { onSubmit: schema },
    onSubmit: ({ value }) => {
      if (create.isPending) return
      create.mutate(
        { name: value.name.trim(), slug: withSlug ? value.slug.trim() : undefined },
        {
          onSuccess: onCreated,
          onError: (error) => notifications.show({ color: 'red', message: error.message }),
        },
      )
    },
  })

  return (
    <Form form={form} className="grid gap-5">
      <form.Field name="name" validators={{ onBlur: organizationSchema.shape.name }}>
        {(field) => (
          <TextInput
            label="Organization name"
            placeholder={withSlug ? 'e.g. Friday Quiz Club' : undefined}
            name={field.name}
            autoComplete="organization"
            required
            size="md"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(event) => {
              const name = event.currentTarget.value
              if (withSlug && !hasCustomSlug.current) {
                form.setFieldValue('slug', slugFromOrganizationName(name))
              }
              field.handleChange(name)
            }}
            error={field.state.meta.isTouched && field.state.meta.errors[0]?.message}
          />
        )}
      </form.Field>
      {withSlug && (
        <form.Field name="slug" validators={{ onBlur: organizationWithSlugSchema.shape.slug }}>
          {(field) => (
            <TextInput
              label="Organization slug"
              name={field.name}
              required
              size="md"
              placeholder="quiz-club"
              autoCapitalize="none"
              spellCheck={false}
              value={field.state.value}
              onChange={(event) => {
                const slug = event.currentTarget.value
                hasCustomSlug.current = slug.length > 0
                field.handleChange(slug)
              }}
              onBlur={field.handleBlur}
              error={field.state.meta.isTouched && field.state.meta.errors[0]?.message}
            />
          )}
        </form.Field>
      )}
      <div className={onCancel ? 'flex flex-wrap justify-end gap-2 border-t border-gray-200 pt-4' : 'grid'}>
        {onCancel && (
          <Button type="button" variant="default" onClick={onCancel} disabled={create.isPending}>
            Cancel
          </Button>
        )}
        <Button type="submit" size={onCancel ? 'sm' : 'md'} loading={create.isPending}>
          Create organization
        </Button>
      </div>
    </Form>
  )
}
