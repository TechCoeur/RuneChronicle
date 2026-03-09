import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

interface Props {
  name: string
  subtitle: string
  tags?: string[]
  onPress: () => void
}

export function ReferenceCard({ name, subtitle, tags, onPress }: Props) {
  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-3 active:bg-white/10"
      onPress={onPress}
    >
      <View className="flex-row items-start justify-between mb-1">
        <View className="flex-1 mr-3">
          <Text className="text-parchment font-bold text-base" numberOfLines={1}>
            {name}
          </Text>
          <Text className="text-parchment/50 text-xs mt-0.5" numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={14} color="rgba(245,230,200,0.3)" />
      </View>

      {tags && tags.length > 0 ? (
        <View className="flex-row flex-wrap gap-1.5 mt-2">
          {tags.map((tag) => (
            <View
              key={tag}
              className="px-2 py-0.5 rounded-full"
              style={{ borderWidth: 1, borderColor: 'rgba(245,230,200,0.2)', backgroundColor: 'rgba(245,230,200,0.06)' }}
            >
              <Text className="text-parchment/60 text-xs">{tag}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </TouchableOpacity>
  )
}
