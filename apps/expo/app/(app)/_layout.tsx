import { View, Platform, StyleSheet } from 'react-native'
import { Tabs, Redirect } from 'expo-router'
import { StatusBar } from 'react-native'
import { useAuth } from '@runechronicle/api'
import { useTheme } from '@/hooks/useTheme'
import { ThemeBackground } from '@/components/backgrounds/ThemeBackground'
import { AppTabBar } from '@/components/AppTabBar'
import { AppHeader } from '@/components/AppHeader'
import { AppSidebar } from '@/components/AppSidebar'

const isWeb = Platform.OS === 'web'

export default function AppLayout() {
  const { session } = useAuth()
  const { theme } = useTheme()
  const c = theme.colors

  if (!session) return <Redirect href="/(auth)/sign-in" />

  return (
    <ThemeBackground>
      <StatusBar barStyle="light-content" backgroundColor={c.bg} />
      {!isWeb && <AppHeader />}
      <View style={[styles.root, isWeb && styles.rootWeb]}>
        {isWeb && <AppSidebar />}
        <View style={styles.content}>
          <Tabs
            tabBar={isWeb ? () => null : (props) => <AppTabBar {...props} />}
            screenOptions={{ headerShown: false }}
          >
            <Tabs.Screen name="dashboard" />
            <Tabs.Screen name="campaigns" />
            <Tabs.Screen name="characters" />
            <Tabs.Screen name="tools" />
            <Tabs.Screen name="profile" />
          </Tabs>
        </View>
      </View>
    </ThemeBackground>
  )
}

const styles = StyleSheet.create({
  root:    { flex: 1 },
  rootWeb: { flexDirection: 'row' },
  content: { flex: 1 },
})
