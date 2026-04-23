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
            <Tabs.Screen name="characters" />
            <Tabs.Screen name="campaigns" />
            <Tabs.Screen name="combat" />
            <Tabs.Screen name="notes" />
            {/* Keep tools + profile accessible as non-tab routes */}
            <Tabs.Screen name="tools" options={{ href: null }} />
            <Tabs.Screen name="profile" options={{ href: null }} />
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
