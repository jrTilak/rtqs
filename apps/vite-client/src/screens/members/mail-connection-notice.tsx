import { Alert, Button } from '@mantine/core'
import { useNavigate } from '@tanstack/react-router'

export function MailConnectionNotice({ deliveryFailed = false }: { deliveryFailed?: boolean }) {
  const navigate = useNavigate()
  return (
    <Alert
      color="yellow"
      title={deliveryFailed ? 'Check the primary sender' : 'Connect a Gmail sender'}
    >
      <p>
        {deliveryFailed
          ? 'Gmail could not confirm delivery. Check the sender, then resend the pending invitation.'
          : 'An organization owner needs to connect Gmail and approve sending email before members can be invited.'}
      </p>
      <Button
        mt="sm"
        size="xs"
        variant="default"
        onClick={() => void navigate({ to: '/organization', search: { tab: 'connections' } })}
      >
        Open mail connections
      </Button>
    </Alert>
  )
}
