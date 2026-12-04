import { Alert } from '@mantine/core'
import { Navigate, useLocation, useNavigate, useSearch } from '@tanstack/react-router'
import { useSession } from '@/api/modules/auth/hooks'
import { AuthPanel } from './auth-panel'
import { EmailConfirmationTab } from './email-confirmation-tab'
import { LoginForm } from './login-form'

export function LoginScreen() {
  const login = useLocation({ select: (location) => location.state.login })
  const navigate = useNavigate({ from: '/auth/login' })
  const { data: session } = useSession()
  const { error, invitation } = useSearch({ from: '/auth/login' })
  const confirming = !error && login?.step === 'check-email'

  if (session && !error && invitation) {
    return (
      <Navigate to="/invitations/$invitationId" params={{ invitationId: invitation }} replace />
    )
  }
  if (session && !error) return <Navigate to="/" replace />

  return (
    <AuthPanel title={confirming ? 'Check your inbox' : 'Sign in'}>
      {error && (
        <Alert color="red" title="Couldn’t sign in" mt="md">
          {error === 'session_unavailable'
            ? 'We couldn’t check your session. Please try again.'
            : 'Sign-in didn’t finish. Try Google again or request a new magic link.'}
        </Alert>
      )}
      {confirming ? (
        <EmailConfirmationTab
          email={login.email}
          onEditEmail={() =>
            navigate({
              to: '.',
              search: { invitation },
              replace: true,
              state: { login: { step: 'edit', email: login.email } },
            })
          }
        />
      ) : (
        <LoginForm
          invitation={invitation}
          initialEmail={login?.email ?? ''}
          onRetry={
            error ? () => navigate({ to: '.', search: { invitation }, replace: true }) : undefined
          }
          onSubmit={(email) =>
            navigate({
              to: '.',
              search: { invitation },
              state: { login: { step: 'check-email', email } },
            })
          }
        />
      )}
    </AuthPanel>
  )
}
