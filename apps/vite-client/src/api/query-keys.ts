export const queryKeys = {
  auth: {
    session: () => ['auth', 'session'] as const,
  },
  organization: {
    list: () => ['organization', 'list'] as const,
  },
} as const
