import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useQuest } from '@runechronicle/api'
import type { QuestStatus } from '@runechronicle/types'

const STATUS_COLORS: Record<QuestStatus, string> = {
  active: '#10B981',
  completed: '#8B5CF6',
  failed: '#EF4444',
  hidden: '#6B7280',
}

const STATUS_LABELS: Record<QuestStatus, string> = {
  active: 'Active',
  completed: 'Completed',
  failed: 'Failed',
  hidden: 'Hidden',
}

function StatusBadge({ status }: { status: QuestStatus }) {
  return (
    <View
      style={{ backgroundColor: STATUS_COLORS[status] + '33' }}
      className="rounded-full px-3 py-1 self-start"
    >
      <Text style={{ color: STATUS_COLORS[status] }} className="text-xs font-semibold">
        {STATUS_LABELS[status]}
      </Text>
    </View>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-4">
      <Text className="text-parchment/50 text-xs font-medium uppercase tracking-wider mb-2">
        {label}
      </Text>
      {children}
    </View>
  )
}

export default function QuestDetailScreen() {
  const { id, questId } = useLocalSearchParams<{ id: string; questId: string }>()
  const { data: quest, isLoading } = useQuest(questId)

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center">
        <ActivityIndicator color="#c9a84c" />
      </View>
    )
  }

  if (!quest) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center px-8">
        <Text className="text-parchment/60 text-base text-center">Quest not found.</Text>
      </View>
    )
  }

  return (
    <ScrollView className="flex-1 bg-[#0f0520]" showsVerticalScrollIndicator={false}>
      {/* Top bar */}
      <View className="px-5 pt-5 pb-4 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push(`/(app)/campaigns/${id}/quests/${questId}/edit`)}
        >
          <Ionicons name="pencil-outline" size={22} color="#c9a84c" />
        </TouchableOpacity>
      </View>

      <View className="px-5 pb-8">
        {/* Title & badges */}
        <View className="mb-5">
          <View className="flex-row items-center gap-2 mb-2">
            {quest.is_main_story && (
              <View className="flex-row items-center gap-1 bg-gold/20 rounded-full px-2 py-0.5">
                <Ionicons name="star" size={12} color="#c9a84c" />
                <Text className="text-gold text-xs font-semibold">Main Story</Text>
              </View>
            )}
          </View>
          <Text className="text-parchment text-2xl font-bold mb-3">{quest.title}</Text>
          <StatusBadge status={quest.status} />
        </View>

        {/* Description */}
        <Section label="Description">
          {quest.description ? (
            <Text className="text-parchment text-base leading-relaxed">{quest.description}</Text>
          ) : (
            <Text className="text-parchment/40 text-sm italic">No description provided.</Text>
          )}
        </Section>

        {/* Quest Giver */}
        {quest.quest_giver && (
          <Section label="Quest Giver">
            <Text className="text-parchment text-base">{quest.quest_giver}</Text>
          </Section>
        )}

        {/* Reward */}
        {quest.reward && (
          <Section label="Reward">
            <Text className="text-gold text-base font-medium">{quest.reward}</Text>
          </Section>
        )}

        {/* Notes */}
        {quest.notes && (
          <Section label="Notes">
            <Text className="text-parchment text-base leading-relaxed">{quest.notes}</Text>
          </Section>
        )}
      </View>
    </ScrollView>
  )
}
