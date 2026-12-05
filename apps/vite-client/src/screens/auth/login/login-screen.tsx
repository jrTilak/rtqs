import { useEffect } from 'react'
import { loginDestination } from '@/lib/login-destination'
import { router } from '@/router'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/api'
import { Alert } from '@mantine/core'
import { useLocation, useNavigate, useSearch } from '@tanstack/react-router'
import { AuthPanel } from './auth-panel'
import { EmailConfirmationTab } from './email-confirmation-tab'
import { LoginForm } from './login-form'

export function LoginScreen() {
  const login = useLocation({ select: (location) => location.state.login })
  const navigate = useNavigate({ from: '/auth/login' })
  const { data: session } = useQuery(api.auth.getSessionQueryOptions())
  const { error, email, name, after } = useSearch({ from: '/auth/login' })
  const confirming = !error && login?.step === 'check-email'

  useEffect(() => {
    if (session && !error) window.location.replace(loginDestination(after, router.origin).href)
  }, [session, error, after])

  if (session && !error) return null

  return (
    <AuthPanel title={confirming ? 'Check your inbox' : 'Sign in'}>
      {error && (
        <Alert color="red" title="Couldn’t sign in" mt="md">
          {error === 'session_unavailable'
            ? 'We couldn’t check your session. Please try again.'
            : 'This sign-in link could not be verified. Request a new link below.'}
        </Alert>
      )}
      {confirming ? (
        <EmailConfirmationTab
          email={login.email}
          onEditEmail={() =>
            navigate({
              to: '.',
              search: { after, email, name },
              replace: true,
              state: { login: { ...login, step: 'edit' } },
            })
          }
        />
      ) : (
        <LoginForm
          after={after}
          initialEmail={login?.email ?? email ?? ''}
          initialName={login?.name ?? name ?? ''}
          onRetry={
            error
              ? () => navigate({ to: '.', search: { after, email, name }, replace: true })
              : undefined
          }
          onSubmit={(submittedEmail, submittedName) =>
            navigate({
              to: '.',
              search: { after, email, name },
              state: { login: { step: 'check-email', email: submittedEmail, name: submittedName } },
            })
          }
        />
      )}
    </AuthPanel>
  )
}
