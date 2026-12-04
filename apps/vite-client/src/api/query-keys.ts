export const queryKeys = {
  auth: {
    session: () => ['auth', 'session'] as const,
  },
  organization: {
    list: () => ['organization', 'list'] as const,
    canUpdate: (id: string) => ['organization', id, 'can-update'] as const,
  },
} as const
