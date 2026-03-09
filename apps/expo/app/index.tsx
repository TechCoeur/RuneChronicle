import { View, ActivityIndicator } from 'react-native'

// Navigation is handled entirely by the root layout auth guard (_layout.tsx).
// This screen is shown briefly while the session is being resolved.
export default function Index() {
  return (
    <View className="flex-1 bg-ink items-center justify-center">
      <ActivityIndicator color="#c9a84c" size="large" />
    </View>
  )
}
