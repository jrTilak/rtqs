import { useIsRestoring } from '@tanstack/react-query'
import { Navigate } from '@tanstack/react-router'
import { useSession } from '@/api/modules/auth/hooks'

export function HomeScreen() {
  const restoring = useIsRestoring()
  const session = useSession()
  if (session.data) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="text-3xl font-bold">Home</h1>
      </main>
    )
  }
  if (restoring || session.isPending || session.isFetching) {
    return <main className="p-6" role="status">Checking your session…</main>
  }
  return (
    <Navigate
      to="/auth/login"
      search={session.isError ? { error: 'session_unavailable' } : {}}
      replace
    />
  )
}
