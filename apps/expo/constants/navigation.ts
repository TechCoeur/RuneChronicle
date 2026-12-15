import type { IconName } from '@/components/workspace/WorkspaceUI'
export const WORKSPACE_NAV: {
  key: string
  label: string
  icon: IconName
  route: string
  group: 'workspace' | 'table'
}[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: 'grid-outline',
    route: '/(app)/dashboard',
    group: 'workspace',
  },
  {
    key: 'campaigns',
    label: 'Campaigns',
    icon: 'book-outline',
    route: '/(app)/campaigns',
    group: 'workspace',
  },
  {
    key: 'characters',
    label: 'Characters',
    icon: 'people-outline',
    route: '/(app)/characters',
    group: 'workspace',
  },
  {
    key: 'notes',
    label: 'Notes',
    icon: 'document-text-outline',
    route: '/(app)/notes',
    group: 'workspace',
  },
  {
    key: 'combat',
    label: 'Combat',
    icon: 'shield-outline',
    route: '/(app)/combat',
    group: 'table',
  },
  {
    key: 'tools/dice',
    label: 'Dice Roller',
    icon: 'dice-outline',
    route: '/(app)/tools/dice',
    group: 'table',
  },
  {
    key: 'tools/reference',
    label: 'SRD Reference',
    icon: 'library-outline',
    route: '/(app)/tools/reference',
    group: 'table',
  },
]
export function activeNavigationKey(segments: string[]) {
  const appIndex = segments.indexOf('(app)')
  const parts = segments.slice(appIndex >= 0 ? appIndex + 1 : 0)
  return parts[0] === 'tools' && parts[1]
    ? `tools/${parts[1]}`
    : (parts[0] ?? 'dashboard')
}
