import * as authQueries from './modules/auth/queries'
import * as authMutations from './modules/auth/mutations'
import * as membersQueries from './modules/members/queries'
import * as membersMutations from './modules/members/mutations'
import * as organizationQueries from './modules/organization/queries'
import * as organizationMutations from './modules/organization/mutations'

export const api = {
  auth: { ...authQueries, ...authMutations },
  members: { ...membersQueries, ...membersMutations },
  organization: { ...organizationQueries, ...organizationMutations },
}
