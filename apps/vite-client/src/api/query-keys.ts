import type { authClient } from '@/api/modules/auth/auth-client'
import type { DirectoryQuery } from '@/screens/members/search-schema'

export const queryKeys = {
  auth: {
    session: () => ['auth', 'session'] as const,
  },
  members: {
    organization: (id: string) => ['members', id] as const,
    pages: (id: string) => [...queryKeys.members.organization(id), 'pages'] as const,
    page: (id: string, query: DirectoryQuery) => [...queryKeys.members.pages(id), query] as const,
    role: (id: string) => [...queryKeys.members.organization(id), 'active-member-role'] as const,
    userInvitations: () => ['user-invitations'] as const,
    invitations: (id: string) => [...queryKeys.members.organization(id), 'invitations'] as const,
    invitation: (id: string) => ['invitation', id] as const,
  },
  organization: {
    list: () => ['organization', 'list'] as const,
    checkSlug: (slug: string) => ['organization', 'check-slug', slug] as const,
    permissions: (id: string) => ['organization', id, 'permissions'] as const,
    hasPermission: ({
      organizationId,
      permissions,
    }: Required<
      Pick<
        Parameters<typeof authClient.organization.hasPermission>[0],
        'organizationId' | 'permissions'
      >
    >) => [...queryKeys.organization.permissions(organizationId), permissions] as const,
  },
} as const
