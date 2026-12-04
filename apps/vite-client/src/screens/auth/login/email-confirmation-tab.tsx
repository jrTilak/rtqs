import { Button } from '@mantine/core'
import { IconMail, IconPencil } from '@tabler/icons-react'
import { P } from '@/components/ui/p'

type EmailConfirmationTabProps = {
  email: string
  onEditEmail: () => void
}

export function EmailConfirmationTab({ email, onEditEmail }: EmailConfirmationTabProps) {
  return (
    <>
      <P className="mt-3.5">We sent a sign-in link to</P>
      <div className="mt-2 flex items-center gap-3 rounded-xl bg-cloud px-4 py-3 text-ink">
        <IconMail size={20} className="shrink-0 text-brand" aria-hidden="true" />
        <strong className="min-w-0 wrap-anywhere">{email}</strong>
      </div>
      <P className="mt-4">
        Open the link to sign in. If the email hasn’t arrived, check your spam or junk folder.
      </P>
      <Button
        type="button"
        variant="light"
        mt="lg"
        leftSection={<IconPencil size={16} aria-hidden="true" />}
        onClick={onEditEmail}
      >
        Edit email address
      </Button>
    </>
  )
}
