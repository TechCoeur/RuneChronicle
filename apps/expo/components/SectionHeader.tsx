import { View, Text, TouchableOpacity } from 'react-native'

interface Props {
  title: string
  action?: { label: string; onPress: () => void }
}

export function SectionHeader({ title, action }: Props) {
  return (
    <View className="flex-row items-center justify-between mb-3">
      <Text className="text-parchment/60 text-xs font-semibold uppercase tracking-widest">
        {title}
      </Text>
      {action ? (
        <TouchableOpacity onPress={action.onPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text className="text-gold text-xs font-medium">{action.label}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  )
}
