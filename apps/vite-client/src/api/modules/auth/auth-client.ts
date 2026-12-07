import { betterOrgClient } from '@jrtilak/better-auth-better-org/client'
import { magicLinkClient, organizationClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'
import { organizationAc, organizationRoles } from '@/api/modules/organization/roles'

export const authClient = createAuthClient({
  baseURL:
    import.meta.env.VITE_SERVER_BASE_URL || (import.meta.env.DEV ? 'http://localhost:3000' : undefined),
  plugins: [
    magicLinkClient(),
    organizationClient({ ac: organizationAc, roles: organizationRoles }),
    betterOrgClient(),
  ],
})
