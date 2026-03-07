import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

interface Props {
  icon: keyof typeof Ionicons.glyphMap
  title: string
  subtitle: string
  action?: { label: string; onPress: () => void }
}

export function EmptyState({ icon, title, subtitle, action }: Props) {
  return (
    <View className="items-center justify-center py-16 px-6">
      <Ionicons name={icon} size={56} color="rgba(245,230,200,0.15)" />
      <Text className="text-parchment text-lg font-bold mt-4 text-center">{title}</Text>
      <Text className="text-parchment/40 text-sm text-center mt-2 leading-relaxed">
        {subtitle}
      </Text>
      {action && (
        <TouchableOpacity
          className="mt-6 bg-gold rounded-lg px-6 py-3"
          onPress={action.onPress}
        >
          <Text className="text-ink font-semibold">{action.label}</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}
