import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useLocations, useFactions, useLoreEntries } from '@runechronicle/api'

interface HubCardProps {
  title: string
  count: number | undefined
  icon: React.ComponentProps<typeof Ionicons>['name']
  onPress: () => void
  loading?: boolean
}

function HubCard({ title, count, icon, onPress, loading }: HubCardProps) {
  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-5 border border-parchment/10 mb-4 flex-row items-center justify-between"
      onPress={onPress}
    >
      <View className="flex-row items-center gap-4">
        <View className="w-11 h-11 rounded-lg bg-gold/15 items-center justify-center">
          <Ionicons name={icon} size={22} color="#c9a84c" />
        </View>
        <View>
          <Text className="text-parchment font-semibold text-base">{title}</Text>
          {loading ? (
            <ActivityIndicator size="small" color="rgba(245,230,200,0.4)" />
          ) : (
            <Text className="text-parchment/50 text-sm mt-0.5">
              {count ?? 0} {count === 1 ? 'entry' : 'entries'}
            </Text>
          )}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color="rgba(245,230,200,0.4)" />
    </TouchableOpacity>
  )
}

export default function WorldHubScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: locations, isLoading: loadingLoc } = useLocations(id)
  const { data: factions, isLoading: loadingFac } = useFactions(id)
  const { data: lore, isLoading: loadingLore } = useLoreEntries(id)

  return (
    <View className="flex-1 bg-[#0f0520]">
      {/* Header */}
      <View className="px-5 pt-5 pb-6">
        <TouchableOpacity className="mb-5" onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-parchment text-2xl font-bold">World Building</Text>
        <Text className="text-parchment/50 text-sm mt-1">
          Explore the lore, places, and factions of your campaign
        </Text>
      </View>

      <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
        <View className="pb-8">
          <HubCard
            title="Locations"
            count={locations?.length}
            icon="location-outline"
            loading={loadingLoc}
            onPress={() => router.push(`/(app)/campaigns/${id}/world/locations`)}
          />
          <HubCard
            title="Factions"
            count={factions?.length}
            icon="people-outline"
            loading={loadingFac}
            onPress={() => router.push(`/(app)/campaigns/${id}/world/factions`)}
          />
          <HubCard
            title="Lore Entries"
            count={lore?.length}
            icon="library-outline"
            loading={loadingLore}
            onPress={() => router.push(`/(app)/campaigns/${id}/world/lore`)}
          />
        </View>
      </ScrollView>
    </View>
  )
}
