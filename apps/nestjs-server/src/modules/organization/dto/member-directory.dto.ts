import { z } from 'zod';

export const memberDirectoryQuery = z.object({
  search: z.string().trim().max(320).default(''),
  role: z.enum(['owner', 'admin', 'member']).optional(),
  sort: z.enum(['name', 'email', 'role', 'joined']).default('name'),
  direction: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().positive().safe().default(1),
  pageSize: z.enum(['10', '25', '50']).default('10').transform(Number),
});

export type MemberDirectoryQuery = z.infer<typeof memberDirectoryQuery>;
