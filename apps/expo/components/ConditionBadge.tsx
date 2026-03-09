import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

interface Props {
  condition: string
  onRemove?: () => void
}

export function ConditionBadge({ condition, onRemove }: Props) {
  return (
    <View
      className="flex-row items-center gap-1 rounded-full px-2 py-0.5"
      style={{
        backgroundColor: 'rgba(139,0,0,0.25)',
        borderWidth: 1,
        borderColor: 'rgba(239,68,68,0.4)',
      }}
    >
      <Text className="text-xs font-medium" style={{ color: '#f87171' }}>
        {condition}
      </Text>
      {onRemove ? (
        <TouchableOpacity
          onPress={onRemove}
          hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
        >
          <Ionicons name="close" size={11} color="rgba(248,113,113,0.8)" />
        </TouchableOpacity>
      ) : null}
    </View>
  )
}
