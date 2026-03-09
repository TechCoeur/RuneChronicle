import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { Faction } from '@runechronicle/types'

interface Props {
  faction: Faction
  onPress: () => void
}

export function FactionCard({ faction, onPress }: Props) {
  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-3 active:bg-white/10"
      onPress={onPress}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1 mr-3">
          <Text className="text-parchment font-bold text-base" numberOfLines={1}>
            {faction.name}
          </Text>
          {faction.alignment ? (
            <Text className="text-parchment/50 text-xs mt-0.5 italic">{faction.alignment}</Text>
          ) : null}
        </View>

        <View className="flex-row items-center gap-2">
          <View className="flex-row items-center gap-1">
            <Ionicons
              name={faction.is_revealed ? 'eye-outline' : 'eye-off-outline'}
              size={13}
              color={faction.is_revealed ? 'rgba(16,185,129,0.7)' : 'rgba(245,230,200,0.25)'}
            />
            {!faction.is_revealed ? (
              <Text className="text-parchment/30 text-xs">Hidden</Text>
            ) : null}
          </View>
          <Ionicons name="chevron-forward" size={14} color="rgba(245,230,200,0.3)" />
        </View>
      </View>

      {faction.description ? (
        <Text className="text-parchment/50 text-sm leading-relaxed mt-2" numberOfLines={2}>
          {faction.description}
        </Text>
      ) : null}
    </TouchableOpacity>
  )
}
