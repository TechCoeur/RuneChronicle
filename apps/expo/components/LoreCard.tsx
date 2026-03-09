import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { LoreEntry } from '@runechronicle/types'

interface Props {
  lore: LoreEntry
  onPress: () => void
}

export function LoreCard({ lore, onPress }: Props) {
  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-3 active:bg-white/10"
      onPress={onPress}
    >
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1 mr-3">
          <Text className="text-parchment font-bold text-base" numberOfLines={1}>
            {lore.title}
          </Text>
        </View>

        <View className="flex-row items-center gap-1.5">
          <Ionicons
            name={lore.is_revealed ? 'eye-outline' : 'eye-off-outline'}
            size={14}
            color={lore.is_revealed ? 'rgba(16,185,129,0.7)' : 'rgba(245,230,200,0.25)'}
          />
        </View>
      </View>

      <View className="mb-2">
        <View
          className="self-start px-2 py-0.5 rounded-full"
          style={{ borderWidth: 1, borderColor: 'rgba(107,33,168,0.5)', backgroundColor: 'rgba(107,33,168,0.15)' }}
        >
          <Text className="text-xs font-medium" style={{ color: '#a855f7' }}>
            {lore.category}
          </Text>
        </View>
      </View>

      {lore.content ? (
        <Text className="text-parchment/50 text-sm leading-relaxed" numberOfLines={2}>
          {lore.content}
        </Text>
      ) : (
        <Text className="text-parchment/25 text-sm italic">No content yet.</Text>
      )}

      {!lore.is_revealed ? (
        <View className="mt-2 flex-row items-center gap-1">
          <Ionicons name="lock-closed-outline" size={11} color="rgba(245,230,200,0.3)" />
          <Text className="text-parchment/30 text-xs italic">Hidden from players</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  )
}
