import { useLocation, useNavigate } from '@tanstack/react-router'
import { AuthPanel } from './auth-panel'
import { EmailConfirmationTab } from './email-confirmation-tab'
import { LoginForm } from './login-form'

export function LoginScreen() {
  const login = useLocation({ select: (location) => location.state.login })
  const navigate = useNavigate({ from: '/auth/login' })
  const confirming = login?.step === 'check-email'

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
