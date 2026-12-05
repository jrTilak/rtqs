import { useQuery } from '@tanstack/react-query'
import { api } from '@/api'
import { MemberDirectory } from './member-directory'

export function MembersScreen() {
  const session = useQuery(api.auth.getSessionQueryOptions())
  const id = session.data?.session.activeOrganizationId
  return id ? <MemberDirectory key={id} id={id} email={session.data?.user.email} /> : null
}
