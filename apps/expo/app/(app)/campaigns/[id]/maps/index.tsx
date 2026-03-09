import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useMaps } from '@runechronicle/api'
import type { GameMap, MapType } from '@runechronicle/types'

const TYPE_LABELS: Record<MapType, string> = {
  world: 'World',
  regional: 'Regional',
  dungeon: 'Dungeon',
}

const TYPE_COLORS: Record<MapType, string> = {
  world: '#10B981',
  regional: '#3B82F6',
  dungeon: '#F59E0B',
}

function MapTypeBadge({ type }: { type: MapType }) {
  return (
    <View
      style={{ backgroundColor: TYPE_COLORS[type] + '33' }}
      className="rounded-full px-2 py-0.5"
    >
      <Text style={{ color: TYPE_COLORS[type] }} className="text-xs font-medium">
        {TYPE_LABELS[type]}
      </Text>
    </View>
  )
}

function MapRow({ map, campaignId }: { map: GameMap; campaignId: string }) {
  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-3"
      onPress={() => router.push(`/(app)/campaigns/${campaignId}/maps/${map.id}`)}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-3 flex-1 mr-3">
          <View className="w-10 h-10 rounded-lg bg-white/10 items-center justify-center">
            <Ionicons name="map-outline" size={20} color="rgba(245,230,200,0.5)" />
          </View>
          <Text className="text-parchment font-semibold text-base flex-1" numberOfLines={1}>
            {map.name}
          </Text>
        </View>
        <MapTypeBadge type={map.type} />
      </View>
    </TouchableOpacity>
  )
}

export default function MapsListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: maps, isLoading } = useMaps(id)

  return (
    <View className="flex-1 bg-[#0f0520]">
      {/* Header */}
      <View className="px-5 pt-5 pb-4 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-parchment text-lg font-bold">Maps</Text>
        <TouchableOpacity
          onPress={() => router.push(`/(app)/campaigns/${id}/maps/new`)}
        >
          <Ionicons name="add-circle-outline" size={26} color="#c9a84c" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#c9a84c" />
        </View>
      ) : !maps || maps.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Ionicons name="map-outline" size={48} color="rgba(245,230,200,0.2)" />
          <Text className="text-parchment/40 text-base mt-4 text-center">No maps yet</Text>
          <Text className="text-parchment/25 text-sm mt-1 text-center">
            Tap + to add your first map
          </Text>
        </View>
      ) : (
        <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
          <View className="pb-8">
            {maps.map((map: GameMap) => (
              <MapRow key={map.id} map={map} campaignId={id} />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  )
}
