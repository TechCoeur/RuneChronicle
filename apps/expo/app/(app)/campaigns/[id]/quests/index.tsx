import { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useQuests } from '@runechronicle/api'
import type { Quest, QuestStatus } from '@runechronicle/types'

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

type Tab = 'all' | 'active' | 'completed'

function StatusBadge({ status }: { status: QuestStatus }) {
  return (
    <View
      style={{ backgroundColor: STATUS_COLORS[status] + '33' }}
      className="rounded-full px-2 py-0.5"
    >
      <Text style={{ color: STATUS_COLORS[status] }} className="text-xs font-medium">
        {STATUS_LABELS[status]}
      </Text>
    </View>
  )
}

function QuestRow({ quest, campaignId }: { quest: Quest; campaignId: string }) {
  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-3"
      onPress={() => router.push(`/(app)/campaigns/${campaignId}/quests/${quest.id}`)}
    >
      <View className="flex-row items-start justify-between mb-1">
        <View className="flex-row items-center gap-2 flex-1 mr-3">
          {quest.is_main_story && (
            <Ionicons name="star" size={14} color="#c9a84c" />
          )}
          <Text className="text-parchment font-semibold flex-1" numberOfLines={1}>
            {quest.title}
          </Text>
        </View>
        <StatusBadge status={quest.status} />
      </View>
      {quest.quest_giver && (
        <Text className="text-parchment/50 text-xs mt-1">
          Given by: {quest.quest_giver}
        </Text>
      )}
    </TouchableOpacity>
  )
}

export default function QuestsListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: quests, isLoading } = useQuests(id)
  const [activeTab, setActiveTab] = useState<Tab>('all')

  const filtered = (quests ?? []).filter((q: Quest) => {
    if (activeTab === 'all') return true
    if (activeTab === 'active') return q.status === 'active' || q.status === 'failed'
    if (activeTab === 'completed') return q.status === 'completed'
    return true
  })

  const tabs: { key: Tab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'completed', label: 'Completed' },
  ]

  return (
    <View className="flex-1 bg-[#0f0520]">
      {/* Header */}
      <View className="px-5 pt-5 pb-4 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-parchment text-lg font-bold">Quests</Text>
        <TouchableOpacity
          onPress={() => router.push(`/(app)/campaigns/${id}/quests/new`)}
        >
          <Ionicons name="add-circle-outline" size={26} color="#c9a84c" />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View className="flex-row px-5 gap-2 mb-4">
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            className={`flex-1 py-2 rounded-lg items-center border ${
              activeTab === tab.key
                ? 'bg-gold/20 border-gold/60'
                : 'bg-white/5 border-parchment/10'
            }`}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text
              className={`text-sm font-medium ${
                activeTab === tab.key ? 'text-gold' : 'text-parchment/60'
              }`}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#c9a84c" />
        </View>
      ) : filtered.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Ionicons name="map-outline" size={48} color="rgba(245,230,200,0.2)" />
          <Text className="text-parchment/40 text-base mt-4 text-center">No quests here yet</Text>
          <Text className="text-parchment/25 text-sm mt-1 text-center">
            Tap + to add a quest
          </Text>
        </View>
      ) : (
        <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
          <View className="pb-8">
            {filtered.map((quest: Quest) => (
              <QuestRow key={quest.id} quest={quest} campaignId={id} />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  )
}
