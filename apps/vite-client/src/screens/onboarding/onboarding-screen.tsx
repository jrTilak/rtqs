import { Tabs } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { IconBuildingPlus, IconChevronRight, IconMail } from '@tabler/icons-react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { PendingUserInvitations } from '@/screens/invitations/pending-user-invitations'
import { OnboardingAccount } from './onboarding-account'
import { CreateOrganizationForm } from './create-organization-form'
import { P } from '@/components/ui/p'
import { api } from '@/api'

export function OnboardingScreen() {
  const { tab } = useSearch({ from: '/_authenticated/onboarding' })
  const navigate = useNavigate({ from: '/onboarding' })
  const { data: session } = useQuery(api.auth.getSessionQueryOptions())

  if (!session) return null
  const { name, email } = session.user
  const suggestedName = `${name.trim() || email.split('@')[0]}’s organization`

  return (
    <main className="grid min-h-svh place-items-center bg-cloud px-4 py-8 sm:px-8">
      <Tabs
        aria-label="Organization onboarding"
        value={tab}
        onChange={(value) => {
          if (value === 'new' || value === 'invitations') {
            void navigate({ search: { tab: value }, resetScroll: false })
          }
        }}
        variant="pills"
        className="grid w-full max-w-[54rem] overflow-hidden rounded-sm border border-[#dddde9] bg-white shadow-[0_12px_44px_-24px_#24204f55] md:grid-cols-[15rem_1fr]"
        classNames={{
          list: 'grid grid-cols-2 gap-2 md:grid-cols-1',
          tab: 'min-w-0 justify-start rounded-sm border border-white/25 bg-white/5 px-3 py-3 text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white data-[active]:border-white data-[active]:bg-white data-[active]:text-brand md:py-3.5',
          tabLabel:
            'flex w-full items-center gap-2 text-left text-sm leading-tight font-semibold whitespace-normal',
        }}
      >
        <div className="flex min-w-0 flex-col bg-[#30288b] px-5 py-6 sm:p-7 md:px-6 md:py-7">
          <div className="mb-5 flex items-center gap-2.5 text-xl font-bold tracking-tight text-white md:mb-9">
            <span className="grid size-9 place-items-center rounded-sm bg-white">
              <img src={`${import.meta.env.BASE_URL}rtqs-logo.svg`} width="28" height="28" alt="" />
            </span>
            RTQS
          </div>
          <Tabs.List aria-label="Organization onboarding">
            {(
              [
                ['new', 'New organization', IconBuildingPlus],
                ['invitations', 'Invitations', IconMail],
              ] as const
            ).map(([value, label, Icon]) => (
              <Tabs.Tab key={value} value={value}>
                <Icon size={18} className="shrink-0" stroke={1.8} aria-hidden />
                <span>{label}</span>
                {tab === value && (
                  <IconChevronRight
                    size={15}
                    className="ml-auto hidden shrink-0 md:block"
                    aria-hidden
                  />
                )}
              </Tabs.Tab>
            ))}
          </Tabs.List>
          <OnboardingAccount email={email} />
        </div>

        <div className="flex h-[27rem] min-w-0 flex-col overflow-y-auto px-6 py-8 sm:px-10 md:h-[31rem] md:px-12">
          <Tabs.Panel value="new" className="my-auto shrink-0">
            <h1 className="text-2xl leading-tight font-bold tracking-tight text-ink sm:text-[1.75rem]">
              Create an organization
            </h1>
            <P className="mt-2 mb-7 text-sm">Choose the name your members will see.</P>
            <CreateOrganizationForm
              initialName={suggestedName}
              onCreated={() => void navigate({ to: '/', replace: true })}
            />
          </Tabs.Panel>
          <Tabs.Panel value="invitations" className="shrink-0" keepMounted={false}>
            <PendingUserInvitations onboarding />
          </Tabs.Panel>
        </div>
      </Tabs>
    </main>
  )
}
