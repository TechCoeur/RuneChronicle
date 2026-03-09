import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { CharacterWithPlayer } from '@runechronicle/types'
import { HPTracker } from './HPTracker'

interface Props {
  character: CharacterWithPlayer
  onPress: () => void
}

export function CharacterCard({ character, onPress }: Props) {
  const isPC = character.type === 'pc'
  const typeBadgeColor = isPC ? '#3B82F6' : '#F97316'
  const typeLabel = isPC ? 'PC' : 'NPC'

  const raceLine = [character.race, character.class].filter(Boolean).join(' · ')

  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-3 active:bg-white/10"
      onPress={onPress}
    >
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1 mr-3">
          <View className="flex-row items-center gap-2 mb-0.5">
            <Text className="text-parchment font-bold text-base" numberOfLines={1}>
              {character.name}
            </Text>
            <View
              className="rounded-full px-1.5 py-0.5"
              style={{ backgroundColor: `${typeBadgeColor}22`, borderWidth: 1, borderColor: `${typeBadgeColor}66` }}
            >
              <Text className="text-xs font-semibold" style={{ color: typeBadgeColor }}>
                {typeLabel}
              </Text>
            </View>
          </View>
          {raceLine ? (
            <Text className="text-parchment/50 text-xs">{raceLine}</Text>
          ) : null}
        </View>

        <View className="flex-row items-center gap-2">
          <View
            className="rounded-full px-2 py-0.5"
            style={{ backgroundColor: 'rgba(201,168,76,0.15)', borderWidth: 1, borderColor: 'rgba(201,168,76,0.4)' }}
          >
            <Text className="text-gold text-xs font-bold">Lv {character.level}</Text>
          </View>
          <Ionicons name="chevron-forward" size={14} color="rgba(245,230,200,0.3)" />
        </View>
      </View>

      <HPTracker
        current={character.hp_current}
        max={character.hp_max}
        onHpChange={() => {}}
        size="sm"
      />
    </TouchableOpacity>
  )
}
