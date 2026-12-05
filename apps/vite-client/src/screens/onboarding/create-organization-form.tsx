import { api } from '@/api'
import { DialogActions } from '@/components/ui/dialog-actions'
import { useQuery } from '@tanstack/react-query'
import { useRef } from 'react'
import { useDebouncedValue } from '@mantine/hooks'
import { Button, Loader, TextInput } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useForm, useSelector } from '@tanstack/react-form'
import { slugFromName } from '@/lib/slug'
import { Form } from '@/components/ui/form'

import { organizationWithSlugSchema } from './schema'

export function CreateOrganizationForm({
  initialName = '',
  onCancel,
  onCreated,
}: {
  initialName?: string
  onCancel?: () => void
  onCreated?: () => void
}) {
  const create = api.organization.useCreateOrganization()
  const hasCustomSlug = useRef(false)
  const form = useForm({
    defaultValues: { name: initialName, slug: slugFromName(initialName) },
    validators: { onSubmit: organizationWithSlugSchema },
    onSubmit: ({ value }): void => {
      if (create.isPending || !canCreate || value.slug.trim() !== checkedSlug) return
      create.mutate(
        { name: value.name.trim(), slug: value.slug.trim() },
        {
          onSuccess: onCreated,
          onError: (error) => notifications.show({ color: 'red', message: error.message }),
        },
      )
    },
  })

  const slug = useSelector(form.store, (state) => state.values.slug.trim())
  const [checkedSlug, , { flush }] = useDebouncedValue(slug, 350)
  const ready = slug === checkedSlug && organizationWithSlugSchema.shape.slug.safeParse(slug).success
  const availability = useQuery({
    ...api.organization.checkSlugQueryOptions(checkedSlug),
    enabled: ready,
    refetchOnWindowFocus: false,
  })
  const canCreate: boolean = ready && availability.isSuccess && availability.data && !availability.isFetching

  function checkOnBlur() {
    flush()
    if (ready && availability.isError && !availability.isFetching) void availability.refetch()
  }

  return (
    <Form form={form} className="grid gap-5">
      <form.Field name="name" validators={{ onBlur: organizationWithSlugSchema.shape.name }}>
        {(field) => (
          <TextInput
            label="Name"
            placeholder="e.g. Friday Quiz Club"
            name={field.name}
            autoComplete="organization"
            required
            size="md"
            value={field.state.value}
            onBlur={() => {
              field.handleBlur()
              if (!hasCustomSlug.current) checkOnBlur()
            }}
            onChange={(event) => {
              const name = event.currentTarget.value
              if (!hasCustomSlug.current) {
                form.setFieldValue('slug', slugFromName(name))
              }
              field.handleChange(name)
            }}
            error={field.state.meta.isTouched && field.state.meta.errors[0]?.message}
          />
        )}
      </form.Field>
      <form.Field name="slug" validators={{ onBlur: organizationWithSlugSchema.shape.slug }}>
        {(field) => (
          <TextInput
            label="Slug"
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
            onBlur={() => {
              field.handleBlur()
              checkOnBlur()
            }}
            rightSectionPointerEvents="none"
            rightSection={
              ready && availability.isFetching ? (
                <Loader size="xs" role="status" aria-label="Checking slug availability" />
              ) : null
            }
            error={
              (field.state.meta.isTouched && field.state.meta.errors[0]?.message) ||
              (ready &&
                !availability.isFetching &&
                (availability.isError
                  ? 'Couldn’t check availability. Focus the slug and try again.'
                  : availability.data === false
                    ? 'This slug is already taken.'
                    : undefined))
            }
          />
        )}
      </form.Field>
      {onCancel ? (
        <DialogActions onCancel={onCancel} busy={create.isPending}>
          <Button type="submit" disabled={!canCreate} loading={create.isPending}>
            Create organization
          </Button>
        </DialogActions>
      ) : (
        <Button type="submit" size="md" disabled={!canCreate} loading={create.isPending}>
          Create organization
        </Button>
      )}
    </Form>
  )
}
