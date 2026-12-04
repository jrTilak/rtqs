import { useSession } from '@/api/modules/auth/hooks'
import { MemberDirectory } from './member-directory'

export function MembersScreen() {
  const session = useSession()
  const id = session.data?.activeOrganizationId
  return id ? <MemberDirectory key={id} id={id} email={session.data?.profile?.email} /> : null
}
