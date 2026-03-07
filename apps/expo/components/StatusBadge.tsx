import { View, Text } from 'react-native'
import { CAMPAIGN_STATUS_COLORS, CAMPAIGN_STATUS_LABELS } from '@runechronicle/types'
import type { CampaignStatus } from '@runechronicle/types'

interface Props {
  status: CampaignStatus
  size?: 'sm' | 'md'
}

export function StatusBadge({ status, size = 'md' }: Props) {
  const color = CAMPAIGN_STATUS_COLORS[status]
  const label = CAMPAIGN_STATUS_LABELS[status]

  return (
    <View
      className={`rounded-full flex-row items-center gap-1.5 self-start ${
        size === 'sm' ? 'px-2 py-0.5' : 'px-3 py-1'
      }`}
      style={{ backgroundColor: `${color}22`, borderWidth: 1, borderColor: `${color}66` }}
    >
      <View
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
      <Text
        className={`font-medium ${size === 'sm' ? 'text-xs' : 'text-sm'}`}
        style={{ color }}
      >
        {label}
      </Text>
    </View>
  )
}
