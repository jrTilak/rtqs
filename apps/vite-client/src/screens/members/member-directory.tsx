import { useQuery } from '@tanstack/react-query'
import { api } from '@/api'
import { AppDialog } from '@/components/ui/app-dialog'
import { useState } from 'react'
import { Alert, Button, NativeSelect, Pagination, Tabs, TextInput } from '@mantine/core'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useDebouncedValue } from '@mantine/hooks'
import { IconSearch, IconUserPlus } from '@tabler/icons-react'
import type { DirectoryQuery, MemberSort } from '@/screens/members/search-schema'
import type { MemberRole } from '@/api/modules/members/lib'
import { InviteForm } from './invite-form'
import { MemberTable } from './member-table'
import { PendingInvitations } from './pending-invitations'

export function MemberDirectory({ id, email }: { id: string; email?: string }) {
  const navigate = useNavigate({ from: '/members' })
  const { tab, ...query } = useSearch({ from: '/_authenticated/_organization/members' })
  const [search] = useDebouncedValue(query.search.trim(), 200)
  const [inviting, setInviting] = useState(false)
  const members = useQuery(api.members.searchMembersQueryOptions(id, { ...query, search }))
  const role = useQuery(api.members.getActiveMemberRoleQueryOptions(id))
  const owner = role.data?.role === 'owner'
  const canManage = !role.isError && (owner || role.data?.role === 'admin')
  const result = members.data
  const page = Math.min(query.page, Math.max(1, Math.ceil((result?.total ?? 0) / query.pageSize)))
  function changeQuery(changes: Partial<DirectoryQuery>) {
    void navigate({
      search: (current) => ({ ...current, page: 1, ...changes }),
      replace: changes.search !== undefined,
      resetScroll: false,
    })
  }
  function setTab(tab: 'members' | 'invitations') {
    void navigate({ search: (current) => ({ ...current, tab }), resetScroll: false })
  }
  function sortBy(sort: MemberSort) {
    changeQuery({
      sort,
      direction: query.sort === sort && query.direction === 'asc' ? 'desc' : 'asc',
    })
  }

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-6 sm:px-8">
      <Tabs
        value={canManage ? tab : 'members'}
        onChange={(value) => setTab(value === 'invitations' ? 'invitations' : 'members')}
        keepMounted={false}
        className="min-w-0"
      >
        {canManage && (
          <Tabs.List mb="md" aria-label="Member management">
            <Tabs.Tab value="members">Members</Tabs.Tab>
            <Tabs.Tab value="invitations">Pending invitations</Tabs.Tab>
          </Tabs.List>
        )}
        <Tabs.Panel value="members">
          <section className="min-w-0 rounded-sm border border-gray-200 bg-white">
            <div className="flex flex-wrap items-center gap-2 px-4 py-4 sm:px-5">
              <TextInput
                aria-label="Search members"
                placeholder="Search by name or email"
                leftSection={<IconSearch size={16} />}
                value={query.search}
                maxLength={320}
                onChange={(event) => changeQuery({ search: event.currentTarget.value })}
                className="w-full sm:w-72"
              />
              <NativeSelect
                aria-label="Filter by role"
                data={[
                  { value: '', label: 'All roles' },
                  { value: 'owner', label: 'Owner' },
                  { value: 'admin', label: 'Admin' },
                  { value: 'member', label: 'Guest' },
                ]}
                value={query.role}
                onChange={(event) =>
                  changeQuery({ role: event.currentTarget.value as MemberRole | '' })
                }
              />
              {(query.search || query.role) && (
                <Button
                  variant="subtle"
                  color="gray"
                  size="xs"
                  onClick={() => changeQuery({ search: '', role: '' })}
                >
                  Clear filters
                </Button>
              )}
              {canManage && (
                <Button
                  className="ml-auto"
                  leftSection={<IconUserPlus size={16} />}
                  onClick={() => setInviting(true)}
                >
                  Invite member
                </Button>
              )}
            </div>
            {role.isError && <Alert color="red">{role.error.message}</Alert>}
            {members.isError ? (
              <Alert color="red">
                {members.error.message}{' '}
                <Button variant="subtle" size="xs" onClick={() => void members.refetch()}>
                  Try again
                </Button>
              </Alert>
            ) : result ? (
              <>
                <MemberTable
                  members={result.members}
                  owner={owner}
                  canManage={canManage}
                  email={email}
                  query={query}
                  onSort={sortBy}
                />
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-gray-200 px-4 py-3 text-sm text-gray-600">
                  <span aria-live="polite" className="mr-auto">
                    {result.total
                      ? `${(page - 1) * query.pageSize + 1}–${(page - 1) * query.pageSize + result.members.length} of ${result.total}`
                      : '0 members'}
                  </span>
                  <label className="flex items-center gap-2">
                    Rows per page
                    <NativeSelect
                      size="xs"
                      aria-label="Rows per page"
                      data={['10', '25', '50']}
                      value={String(query.pageSize)}
                      onChange={(event) =>
                        changeQuery({ pageSize: Number(event.currentTarget.value) })
                      }
                    />
                  </label>
                  <Pagination
                    size="sm"
                    total={Math.max(1, Math.ceil(result.total / query.pageSize))}
                    value={page}
                    onChange={(page) => changeQuery({ page })}
                  />
                </div>
              </>
            ) : (
              <p className="border-t border-gray-200 p-5 text-sm" role="status">
                Loading members…
              </p>
            )}
          </section>
        </Tabs.Panel>
        {canManage && (
          <Tabs.Panel value="invitations">
            <PendingInvitations id={id} onInvite={() => setInviting(true)} />
          </Tabs.Panel>
        )}
      </Tabs>
      <AppDialog
        opened={inviting && canManage}
        onClose={() => setInviting(false)}
        icon={IconUserPlus}
        title="Invite a member"
      >
        <InviteForm
          id={id}
          owner={owner}
          onClose={() => setInviting(false)}
          onInvited={() => {
            setInviting(false)
            setTab('invitations')
          }}
        />
      </AppDialog>
    </div>
  )
}
