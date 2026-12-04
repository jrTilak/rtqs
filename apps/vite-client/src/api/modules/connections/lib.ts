import { z } from 'zod'

const gmailConnections = z.object({
  enabled: z.boolean(),
  accounts: z.array(z.object({ id: z.string(), email: z.email(), primary: z.boolean() })),
})

function path(id: string) {
  return '/api/organizations/' + encodeURIComponent(id) + '/connections/gmail'
}

export async function listGmail(id: string) {
  const response = await fetch(path(id))
  if (!response.ok) throw new Error('Couldn’t load Gmail connections.')
  return gmailConnections.parse(await response.json())
}

export async function connectGmail(id: string) {
  const response = await fetch(path(id), { method: 'POST' })
  if (!response.ok) throw new Error('Couldn’t start Gmail authorization.')
  const { url } = z
    .object({ url: z.url({ hostname: /^accounts\.google\.com$/, protocol: /^https$/ }) })
    .parse(await response.json())
  window.location.assign(url)
}

export async function updateGmail(id: string, accountId: string, action: 'primary' | 'disconnect') {
  const url = path(id) + '/' + encodeURIComponent(accountId)
  const response =
    action === 'primary'
      ? await fetch(url + '/primary', { method: 'PUT' })
      : await fetch(url, { method: 'DELETE' })
  if (!response.ok) throw new Error('Couldn’t update this Gmail connection.')
}
