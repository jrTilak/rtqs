import { useEffect, useRef } from 'react'
import { Button } from '@mantine/core'
import { useSwitchOrganization } from '@/api/modules/organization/hooks'

export function ActivateOrganization({ id }: { id: string }) {
  const { mutate, isError } = useSwitchOrganization()
  const attempted = useRef<string | null>(null)
  useEffect(() => {
    if (attempted.current !== id) {
      attempted.current = id
      mutate(id)
    }
  }, [id, mutate])

  return (
    <main className="p-6" role="status">
      {isError ? (
        <>
          <p>Couldn’t open your organization.</p>
          <Button mt="md" onClick={() => mutate(id)}>
            Try again
          </Button>
        </>
      ) : (
        'Opening your organization…'
      )}
    </main>
  )
}
