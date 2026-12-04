import { authClient } from '@/api/modules/auth/auth-client'

export async function listOrganizations() {
  const { data, error } = await authClient.organization.list()
  if (error) throw new Error(error.message || 'Couldn’t load organizations.')
  return data.map(({ id, name, slug }) => ({ id, name, slug }))
}

export function slugFromOrganizationName(name: string) {
  return name
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export async function createOrganization({ name, slug }: { name: string; slug?: string }) {
  const organizationSlug =
    slug ?? `${slugFromOrganizationName(name) || 'org'}-${crypto.randomUUID()}`
  const { data, error } = await authClient.organization.create({ name, slug: organizationSlug })
  if (error) throw new Error(error.message || 'Couldn’t create the organization.')
  return { id: data.id, name: data.name }
}

export async function switchOrganization(organizationId: string) {
  const { error } = await authClient.organization.setActive({ organizationId })
  if (error) throw new Error(error.message || 'Couldn’t switch organizations.')
}

export async function canUpdateOrganization(organizationId: string) {
  const { data, error } = await authClient.organization.hasPermission({
    organizationId,
    permissions: { organization: ['update'] },
  })
  if (error) throw new Error(error.message || 'Couldn’t check organization permissions.')
  return data.success
}

export async function updateOrganization({
  id,
  name,
  slug,
}: {
  id: string
  name: string
  slug: string
}) {
  const { error } = await authClient.organization.update({
    organizationId: id,
    data: { name, slug },
  })
  if (error) throw new Error(error.message || 'Couldn’t update the organization.')
}

export async function deleteOrganization(organizationId: string) {
  const { error } = await authClient.organization.delete({ organizationId })
  if (error) throw new Error(error.message || 'Couldn’t delete the organization.')
}
