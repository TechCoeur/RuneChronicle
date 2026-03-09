import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useFactions } from '@runechronicle/api'
import type { Faction } from '@runechronicle/types'

function FactionRow({ faction, campaignId }: { faction: Faction; campaignId: string }) {
  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-3"
      onPress={() =>
        router.push(`/(app)/campaigns/${campaignId}/world/factions/${faction.id}`)
      }
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1 mr-3">
          <Text className="text-parchment font-semibold text-base" numberOfLines={1}>
            {faction.name}
          </Text>
          {faction.alignment ? (
            <View className="mt-1.5 self-start bg-white/10 rounded-full px-2 py-0.5">
              <Text className="text-parchment/60 text-xs">{faction.alignment}</Text>
            </View>
          ) : null}
        </View>
        <View className="items-end">
          {faction.is_revealed ? (
            <View className="bg-emerald-500/20 rounded-full px-2 py-0.5">
              <Text className="text-emerald-400 text-xs">Revealed</Text>
            </View>
          ) : (
            <View className="bg-white/10 rounded-full px-2 py-0.5">
              <Text className="text-parchment/40 text-xs">Hidden</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  )
}

export default function FactionsListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: factions, isLoading } = useFactions(id)

  return (
    <View className="flex-1 bg-[#0f0520]">
      {/* Header */}
      <View className="px-5 pt-5 pb-4 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-parchment text-lg font-bold">Factions</Text>
        <TouchableOpacity
          onPress={() => router.push(`/(app)/campaigns/${id}/world/factions/new`)}
        >
          <Ionicons name="add-circle-outline" size={26} color="#c9a84c" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#c9a84c" />
        </View>
      ) : !factions || factions.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Ionicons name="people-outline" size={48} color="rgba(245,230,200,0.2)" />
          <Text className="text-parchment/40 text-base mt-4 text-center">No factions yet</Text>
          <Text className="text-parchment/25 text-sm mt-1 text-center">
            Tap + to add your first faction
          </Text>
        </View>
      ) : (
        <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
          <View className="pb-8">
            {factions.map((faction: Faction) => (
              <FactionRow key={faction.id} faction={faction} campaignId={id} />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  )
}
