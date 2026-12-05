import { z } from 'zod'

export const membersSearchSchema = z.object({
  tab: z.enum(['members', 'invitations']).default('members').catch('members'),
  search: z.string().max(320).default('').catch(''),
  role: z.enum(['', 'owner', 'admin', 'member']).default('').catch(''),
  sort: z.enum(['name', 'email', 'role', 'joined']).default('name').catch('name'),
  direction: z.enum(['asc', 'desc']).default('asc').catch('asc'),
  page: z.number().int().positive().default(1).catch(1),
  pageSize: z.number().refine((value) => [10, 25, 50].includes(value)).default(10).catch(10),
})

export type DirectoryQuery = Omit<z.output<typeof membersSearchSchema>, 'tab'>
export type MemberSort = DirectoryQuery['sort']
