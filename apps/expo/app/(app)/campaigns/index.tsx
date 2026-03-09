import { useState } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCampaigns } from '@runechronicle/api'
import type { CampaignStatus, CampaignWithDM } from '@runechronicle/types'
import { CampaignCard } from '@/components/CampaignCard'
import { EmptyState } from '@/components/EmptyState'

const STATUS_TABS: { label: string; statuses: CampaignStatus[] }[] = [
  { label: 'Active', statuses: ['active', 'paused'] },
  { label: 'Draft', statuses: ['draft'] },
  { label: 'Archived', statuses: ['ended', 'archived'] },
]

export default function CampaignListScreen() {
  const [activeTab, setActiveTab] = useState(0)
  const { data: campaigns, isLoading, refetch, isRefetching } = useCampaigns()

  const filtered = (campaigns ?? []).filter((c: CampaignWithDM) =>
    STATUS_TABS[activeTab].statuses.includes(c.status)
  )

  return (
    <View className="flex-1 bg-[#0f0520]">
      {/* Header */}
      <View className="bg-ink pt-14 pb-4 px-5 flex-row items-center justify-between">
        <Text className="text-parchment text-2xl font-bold">Campaigns</Text>
        <TouchableOpacity
          className="bg-gold rounded-full w-10 h-10 items-center justify-center"
          onPress={() => router.push('/(app)/campaigns/new')}
        >
          <Ionicons name="add" size={22} color="#1a0a2e" />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View className="flex-row bg-ink border-b border-parchment/10">
        {STATUS_TABS.map((tab, i) => (
          <TouchableOpacity
            key={tab.label}
            className={`flex-1 py-3 items-center border-b-2 ${
              i === activeTab ? 'border-gold' : 'border-transparent'
            }`}
            onPress={() => setActiveTab(i)}
          >
            <Text
              className={`text-sm font-medium ${
                i === activeTab ? 'text-gold' : 'text-parchment/50'
              }`}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#c9a84c" />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <CampaignCard
              campaign={item}
              onPress={() => router.push(`/(app)/campaigns/${item.id}`)}
            />
          )}
          contentContainerClassName="p-4 gap-3"
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor="#c9a84c"
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="shield-outline"
              title="No campaigns here"
              subtitle={
                activeTab === 0
                  ? "Start a new campaign to begin your adventure!"
                  : "Nothing to show in this category."
              }
              action={
                activeTab === 0
                  ? { label: 'New Campaign', onPress: () => router.push('/(app)/campaigns/new') }
                  : undefined
              }
            />
          }
        />
      )}
    </View>
  )
}
