import { useLocation, useNavigate } from '@tanstack/react-router'
import { authClient } from '@/lib/auth-client'
import { P } from '@/components/ui/p'
import { AuthPanel } from './auth-panel'
import { EmailConfirmationTab } from './email-confirmation-tab'
import { LoginForm } from './login-form'

export function LoginScreen() {
  const login = useLocation({ select: (location) => location.state.login })
  const navigate = useNavigate({ from: '/auth/login' })
  const { data: session } = authClient.useSession()
  const confirming = login?.step === 'check-email'

  if (session) {
    return (
      <AuthPanel title="You’re signed in">
        <P className="mt-3.5 wrap-anywhere">
          Signed in as <strong>{session.user.email}</strong>.
        </P>
      </AuthPanel>
    )
  }

  return (
    <AuthPanel title={confirming ? 'Check your inbox' : 'Sign in'}>
      {confirming ? (
        <EmailConfirmationTab
          email={login.email}
          onEditEmail={() =>
            navigate({
              to: '.',
              replace: true,
              state: { login: { step: 'edit', email: login.email } },
            })
          }
        />
      ) : (
        <LoginForm
          initialEmail={login?.email ?? ''}
          onSubmit={(email) =>
            navigate({ to: '.', state: { login: { step: 'check-email', email } } })
          }
        />
      )}
    </AuthPanel>
  )
}
