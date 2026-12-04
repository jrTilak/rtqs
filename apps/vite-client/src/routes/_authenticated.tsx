import { createFileRoute } from '@tanstack/react-router'
import { AuthenticatedLayout } from '@/screens/layouts/authenticated-layout'

export const Route = createFileRoute('/_authenticated')({ component: AuthenticatedLayout })
