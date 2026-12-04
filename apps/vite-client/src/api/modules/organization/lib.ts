import { authClient } from '@/api/modules/auth/auth-client'

export async function listOrganizations() {
  const { data, error } = await authClient.organization.list()
  if (error) throw new Error(error.message || 'Couldn’t load organizations.')
  return data.map(({ id, name }) => ({ id, name }))
}

export async function createOrganization({ name }: { name: string }) {
  const prefix = name
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  const slug = `${prefix || 'org'}-${crypto.randomUUID()}`
  const { data, error } = await authClient.organization.create({ name, slug })
  if (error) throw new Error(error.message || 'Couldn’t create the organization.')
  return { id: data.id, name: data.name }
}
