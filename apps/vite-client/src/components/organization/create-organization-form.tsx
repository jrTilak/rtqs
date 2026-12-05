import { api } from '@/api'
import { DialogActions } from '@/components/ui/dialog-actions'
import { useRef } from 'react'
import { Button, TextInput } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useForm } from '@tanstack/react-form'
import { slugFromName } from '@/lib/slug'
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
  const create = api.organization.useCreateOrganization()
  const hasCustomSlug = useRef(false)
  const schema = withSlug ? organizationWithSlugSchema : organizationSchema
  const form = useForm({
    defaultValues: { name: withSlug ? '' : 'My organization', slug: '' },
    validators: { onSubmit: schema },
    onSubmit: ({ value }) => {
      if (create.isPending) return
      const name = value.name.trim()
      const slug = withSlug ? value.slug.trim() : `${slugFromName(name) || 'org'}-${crypto.randomUUID()}`
      create.mutate(
        { name, slug },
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
                form.setFieldValue('slug', slugFromName(name))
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
      {onCancel ? (
        <DialogActions onCancel={onCancel} busy={create.isPending}>
          <Button type="submit" loading={create.isPending}>
            Create organization
          </Button>
        </DialogActions>
      ) : (
        <Button type="submit" size="md" loading={create.isPending}>
          Create organization
        </Button>
      )}
    </Form>
  )
}
