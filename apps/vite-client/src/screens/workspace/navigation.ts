import { IconBuildingCommunity, IconCards, IconLayoutDashboard, IconUsers } from '@tabler/icons-react'

export const workspaceLinks = [
  { to: '/', label: 'Overview', icon: IconLayoutDashboard },
  { to: '/quizzes', label: 'Quizzes', icon: IconCards },
  { to: '/members', label: 'Members', icon: IconUsers },
  { to: '/organization', label: 'My organization', icon: IconBuildingCommunity },
] as const
