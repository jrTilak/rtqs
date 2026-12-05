import { ActionIcon, TextInput } from '@mantine/core'
import { IconMail, IconPencil } from '@tabler/icons-react'
import { P } from '@/components/ui/p'

type EmailConfirmationTabProps = {
  email: string
  onEditEmail: () => void
}

export function EmailConfirmationTab({ email, onEditEmail }: EmailConfirmationTabProps) {
  return (
    <>
      <div className="mt-4 flex items-end gap-2">
        <TextInput
          className="min-w-0 flex-1"
          size="md"
          type="email"
          label="We sent a sign-in link to"
          classNames={{ label: 'mb-1.5' }}
          value={email}
          readOnly
          leftSection={<IconMail size={18} aria-hidden="true" />}
        />
        <ActionIcon
          type="button"
          size="input-md"
          variant="light"
          aria-label="Edit email address"
          onClick={onEditEmail}
        >
          <IconPencil size={18} aria-hidden="true" />
        </ActionIcon>
      </div>
      <P className="mt-4">
        Open the link to sign in. If the email hasn’t arrived, check your spam or junk folder.
      </P>
    </>
  )
}
