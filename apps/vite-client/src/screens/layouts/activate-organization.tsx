import { api } from '@/api'
import { useEffect, useRef } from 'react'
import { Button } from '@mantine/core'

export function ActivateOrganization({ id }: { id: string }) {
  const { mutate, isError } = api.organization.useSetActiveOrganization()
  const attempted = useRef<string | null>(null)
  useEffect(() => {
    if (attempted.current !== id) {
      attempted.current = id
      mutate({ organizationId: id })
    }
  }, [id, mutate])

  return (
    <main className="p-6" role="status">
      {isError ? (
        <>
          <p>Couldn’t open your organization.</p>
          <Button mt="md" onClick={() => mutate({ organizationId: id })}>
            Try again
          </Button>
        </>
      ) : (
        'Opening your organization…'
      )}
    </main>
  )
}
