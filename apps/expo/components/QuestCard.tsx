import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { QUEST_STATUS_LABELS, QUEST_STATUS_COLORS } from '@runechronicle/types'
import type { Quest } from '@runechronicle/types'

interface Props {
  quest: Quest
  onPress: () => void
}

export function QuestCard({ quest, onPress }: Props) {
  const statusColor = QUEST_STATUS_COLORS[quest.status]
  const statusLabel = QUEST_STATUS_LABELS[quest.status]

  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-3 active:bg-white/10"
      onPress={onPress}
    >
      <View className="flex-row items-start justify-between mb-1.5">
        <View className="flex-1 mr-3 flex-row items-start gap-2">
          {quest.is_main_story ? (
            <Ionicons name="star" size={14} color="#c9a84c" style={{ marginTop: 2 }} />
          ) : null}
          <View className="flex-1">
            <Text className="text-parchment font-bold text-base" numberOfLines={2}>
              {quest.title}
            </Text>
            {quest.quest_giver ? (
              <Text className="text-parchment/50 text-xs mt-0.5">
                Given by: {quest.quest_giver}
              </Text>
            ) : null}
          </View>
        </View>

        {!quest.is_revealed ? (
          <Ionicons name="lock-closed" size={14} color="rgba(245,230,200,0.3)" style={{ marginTop: 2 }} />
        ) : null}
      </View>

      <View className="flex-row items-center justify-between mt-1">
        <View
          className="rounded-full flex-row items-center gap-1 self-start px-2 py-0.5"
          style={{ backgroundColor: `${statusColor}22`, borderWidth: 1, borderColor: `${statusColor}66` }}
        >
          <View className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusColor }} />
          <Text className="text-xs font-medium" style={{ color: statusColor }}>
            {statusLabel}
          </Text>
        </View>

        <Ionicons name="chevron-forward" size={14} color="rgba(245,230,200,0.3)" />
      </View>
    </TouchableOpacity>
  )
}
