import { organizationMemberSearchClient } from '@jrtilak/better-auth-better-org/client'
import { magicLinkClient, organizationClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'
import { organizationRoles } from '@/api/modules/organization/roles'

export const authClient = createAuthClient({
  plugins: [
    magicLinkClient(),
    organizationClient({ roles: organizationRoles }),
    organizationMemberSearchClient(),
  ],
})
