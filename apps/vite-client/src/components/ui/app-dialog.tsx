import type { ReactNode } from 'react'
import { Modal } from '@mantine/core'
import type { TablerIcon } from '@tabler/icons-react'

type Props = {
  title: string
  icon: TablerIcon
  opened: boolean
  onClose: () => void
  children: ReactNode
}

export function AppDialog({ title, icon: Icon, opened, onClose, children }: Props) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      centered
      size={460}
      closeButtonProps={{ 'aria-label': 'Close dialog' }}
      title={
        <span className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-brand text-white">
            <Icon size={20} aria-hidden />
          </span>
          <span className="wrap-anywhere">{title}</span>
        </span>
      }
      classNames={{
        content: 'rounded-sm',
        header: 'border-b border-indigo-100 bg-cloud px-5 py-4 sm:px-6',
        title: 'min-w-0 text-xl font-semibold tracking-tight text-ink',
        body: 'grid gap-5 p-5 sm:p-6',
      }}
    >
      {children}
    </Modal>
  )
}
