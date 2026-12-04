import type { DirectoryQuery } from '@/api/modules/members/lib'

export const queryKeys = {
  auth: {
    googleConnection: () => ['auth', 'google-connection'] as const,
    session: () => ['auth', 'session'] as const,
  },
  connections: { gmail: (id: string) => ['connections', id, 'gmail'] as const },
  members: {
    organization: (id: string) => ['members', id] as const,
    pages: (id: string) => [...queryKeys.members.organization(id), 'pages'] as const,
    page: (id: string, query: DirectoryQuery) => [...queryKeys.members.pages(id), query] as const,
    role: (id: string) => [...queryKeys.members.organization(id), 'role'] as const,
    invitations: (id: string) => [...queryKeys.members.organization(id), 'invitations'] as const,
    invitation: (id: string) => ['invitation', id] as const,
  },
  organization: {
    list: () => ['organization', 'list'] as const,
    canUpdate: (id: string) => ['organization', id, 'can-update'] as const,
  },
} as const
