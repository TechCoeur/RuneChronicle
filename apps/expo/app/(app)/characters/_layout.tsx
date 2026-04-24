import { Stack } from 'expo-router'
import { useTheme } from '@/hooks/useTheme'

export default function CharactersLayout() {
  const { theme } = useTheme()
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.bg } }} />
}
