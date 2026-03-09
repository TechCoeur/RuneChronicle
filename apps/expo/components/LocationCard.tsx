import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { Location } from '@runechronicle/types'

interface Props {
  location: Location
  onPress: () => void
}

export function LocationCard({ location, onPress }: Props) {
  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-3 active:bg-white/10"
      onPress={onPress}
    >
      <View className="flex-row items-start justify-between mb-1">
        <View className="flex-1 mr-3">
          <Text className="text-parchment font-bold text-base" numberOfLines={1}>
            {location.name}
          </Text>

          {location.parent_location_id ? (
            <View className="flex-row items-center gap-1 mt-0.5">
              <Ionicons name="location-outline" size={10} color="rgba(245,230,200,0.4)" />
              <Text className="text-parchment/40 text-xs">Has parent location</Text>
            </View>
          ) : null}
        </View>

        <View className="flex-row items-center gap-2">
          <Ionicons
            name={location.is_revealed ? 'eye-outline' : 'eye-off-outline'}
            size={14}
            color={location.is_revealed ? 'rgba(16,185,129,0.7)' : 'rgba(245,230,200,0.25)'}
          />
          <Ionicons name="chevron-forward" size={14} color="rgba(245,230,200,0.3)" />
        </View>
      </View>

      <View className="flex-row items-center gap-2 mt-1.5">
        <View
          className="self-start px-2 py-0.5 rounded-full"
          style={{ borderWidth: 1, borderColor: 'rgba(245,230,200,0.2)', backgroundColor: 'rgba(245,230,200,0.06)' }}
        >
          <Text className="text-parchment/60 text-xs font-medium capitalize">{location.type}</Text>
        </View>

        {!location.is_revealed ? (
          <Text className="text-parchment/30 text-xs italic">Hidden from players</Text>
        ) : null}
      </View>
    </TouchableOpacity>
  )
}
