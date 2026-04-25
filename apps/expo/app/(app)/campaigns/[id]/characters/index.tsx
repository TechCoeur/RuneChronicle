import { useState } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCharacters } from '@runechronicle/api'
import type { CharacterType } from '@runechronicle/types'
import { CharacterCard } from '@/components/CharacterCard'
import { EmptyState } from '@/components/EmptyState'
import { useUserRole } from '@/hooks/useUserRole'

const TABS: { key: CharacterType; label: string }[] = [
  { key: 'pc', label: 'Player Characters' },
  { key: 'npc', label: 'NPCs' },
]

export default function CharacterListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [activeTab, setActiveTab] = useState<CharacterType>('pc')

  const { data: characters, isLoading } = useCharacters(id, activeTab)
  const { isDM } = useUserRole(id)

  const emptyConfig =
    activeTab === 'pc'
      ? {
          icon: 'people-outline' as const,
          title: 'No Player Characters Yet',
          subtitle: 'Add the heroes of your campaign to track their stats and inventory.',
          actionLabel: 'Add Character',
        }
      : {
          icon: 'person-add-outline' as const,
          title: 'No NPCs Yet',
          subtitle: 'Populate your world with non-player characters, villains, and allies.',
          actionLabel: 'Add NPC',
        }

  return (
    <View className="flex-1">
      {/* Header */}
      <View className="px-5 pt-5 pb-3">
        <TouchableOpacity onPress={() => router.back()} className="mb-4">
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-parchment text-2xl font-bold">Characters</Text>
      </View>

      {/* Tabs */}
      <View className="flex-row mx-5 mb-4 bg-white/5 rounded-xl p-1 border border-parchment/10">
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            className={`flex-1 py-2.5 rounded-lg items-center ${
              activeTab === tab.key ? 'bg-gold/20' : ''
            }`}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text
              className={`text-sm font-semibold ${
                activeTab === tab.key ? 'text-gold' : 'text-parchment/50'
              }`}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#c9a84c" />
        </View>
      ) : (
        <FlatList
          data={characters ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          ItemSeparatorComponent={() => <View className="h-3" />}
          renderItem={({ item }) => (
            <CharacterCard
              character={item}
              onPress={() =>
                router.push(
                  `/(app)/campaigns/${id}/characters/${item.id}`
                )
              }
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={emptyConfig.icon}
              title={emptyConfig.title}
              subtitle={emptyConfig.subtitle}
              action={(isDM || activeTab === 'pc') ? {
                label: emptyConfig.actionLabel,
                onPress: () =>
                  router.push(`/(app)/campaigns/${id}/characters/new?type=${activeTab}`),
              } : undefined}
            />
          }
        />
      )}

      {/* Floating add button — players can only add PCs, DMs can add anything */}
      {(isDM || activeTab === 'pc') && (
        <TouchableOpacity
          className="absolute bottom-8 right-6 w-14 h-14 rounded-full items-center justify-center shadow-lg"
          style={{ backgroundColor: '#c9a84c' }}
          onPress={() => router.push(`/(app)/campaigns/${id}/characters/new?type=${activeTab}`)}
        >
          <Ionicons name="add" size={28} color="#0f0520" />
        </TouchableOpacity>
      )}
    </View>
  )
}
