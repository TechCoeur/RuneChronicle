import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { CampaignWithDM } from '@runechronicle/types'
import { StatusBadge } from './StatusBadge'

interface Props {
  campaign: CampaignWithDM
  onPress: () => void
}

export function CampaignCard({ campaign, onPress }: Props) {
  const dmName =
    campaign.dungeon_master?.display_name ??
    campaign.dungeon_master?.username ??
    'Unknown DM'

  const updatedDate = new Date(campaign.updated_at).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })

  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 active:bg-white/10"
      onPress={onPress}
    >
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1 mr-3">
          <Text className="text-parchment font-bold text-base" numberOfLines={1}>
            {campaign.name}
          </Text>
          <Text className="text-parchment/50 text-xs mt-0.5">DM: {dmName}</Text>
        </View>
        <StatusBadge status={campaign.status} size="sm" />
      </View>

      {campaign.description ? (
        <Text className="text-parchment/50 text-sm leading-relaxed mb-3" numberOfLines={2}>
          {campaign.description}
        </Text>
      ) : null}

      <View className="flex-row items-center justify-between">
        <Text className="text-parchment/30 text-xs">Updated {updatedDate}</Text>
        <Ionicons name="chevron-forward" size={14} color="rgba(245,230,200,0.3)" />
      </View>
    </TouchableOpacity>
  )
}
