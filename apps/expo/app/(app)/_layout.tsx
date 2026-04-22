import { Tabs, Redirect } from 'expo-router'
import { StatusBar } from 'react-native'
import { useAuth } from '@runechronicle/api'
import { useTheme } from '@/hooks/useTheme'
import { ThemeBackground } from '@/components/backgrounds/ThemeBackground'
import { AppTabBar } from '@/components/AppTabBar'
import { AppHeader } from '@/components/AppHeader'

export default function AppLayout() {
  const { session } = useAuth()
  const { theme } = useTheme()
  const c = theme.colors

  if (!session) return <Redirect href="/(auth)/sign-in" />

  return (
    <ThemeBackground>
      <StatusBar barStyle="light-content" backgroundColor={c.bg} />
      <AppHeader />
      <Tabs
        tabBar={(props) => <AppTabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tabs.Screen name="campaigns" />
        <Tabs.Screen name="characters" />
        <Tabs.Screen name="tools" />
        <Tabs.Screen name="profile" />
      </Tabs>
    </ThemeBackground>
  )
}
