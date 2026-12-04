import type { ReactNode } from 'react'
import { Button } from '@mantine/core'

export function DialogActions({
  onCancel,
  cancelLabel = 'Cancel',
  busy,
  focusCancel,
  children,
}: {
  onCancel: () => void
  cancelLabel?: string
  busy: boolean
  focusCancel?: boolean
  children: ReactNode
}) {
  return (
    <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 pt-4 only:border-0 only:pt-0">
      <Button
        type="button"
        variant="default"
        disabled={busy}
        data-autofocus={focusCancel || undefined}
        onClick={onCancel}
      >
        {cancelLabel}
      </Button>
      {children}
    </div>
  )
}
