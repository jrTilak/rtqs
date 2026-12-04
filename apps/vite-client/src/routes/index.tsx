import { Anchor, Stack, Title } from '@mantine/core'
import { createFileRoute, Link } from '@tanstack/react-router'
import { usePageStore } from '@/store'

export const Route = createFileRoute('/')({ component: HomePage })

function HomePage() {
  const title = usePageStore((state) => state.title)

  return (
    <Stack align="center">
      <Title>{title}</Title>
      <Anchor component={Link} to="/edit-title">Edit title</Anchor>
    </Stack>
  )
}
