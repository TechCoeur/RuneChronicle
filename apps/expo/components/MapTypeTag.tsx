import { View, Text } from 'react-native'
import type { MapType } from '@runechronicle/types'

interface Props {
  type: MapType
}

const MAP_TYPE_CONFIG: Record<MapType, { label: string; color: string }> = {
  world: { label: 'World', color: '#10B981' },
  regional: { label: 'Regional', color: '#3B82F6' },
  dungeon: { label: 'Dungeon', color: '#F97316' },
}

export function MapTypeTag({ type }: Props) {
  const { label, color } = MAP_TYPE_CONFIG[type]

  return (
    <View
      className="self-start px-2 py-0.5 rounded-full flex-row items-center gap-1"
      style={{ backgroundColor: `${color}18`, borderWidth: 1, borderColor: `${color}55` }}
    >
      <View className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
      <Text className="text-xs font-medium" style={{ color }}>
        {label}
      </Text>
    </View>
  )
}
