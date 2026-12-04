import { CreateOrganizationForm } from '@/components/organization/create-organization-form'
import { P } from '@/components/ui/p'

export function OnboardingScreen() {
  return (
    <main className="grid min-h-svh place-items-center p-5">
      <section className="w-full max-w-md rounded-sm border border-indigo-100 bg-white p-8 shadow-sm sm:p-10">
        <img src={`${import.meta.env.BASE_URL}rtqs-logo.svg`} width="40" height="40" alt="RTQS" />
        <h1 className="mt-6 text-3xl font-bold tracking-tight">Create your organization</h1>
        <P className="mt-3 mb-7">Give your team a place to organize quizzes and invite members.</P>
        <CreateOrganizationForm />
      </section>
    </main>
  )
}
