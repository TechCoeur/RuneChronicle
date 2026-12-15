import {
  View,
  Platform,
  StyleSheet,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native'
import { Tabs, Redirect } from 'expo-router'
import { StatusBar } from 'react-native'
import { useAuthContext } from '@/components/AuthProvider'
import { useTheme } from '@/hooks/useTheme'
import { ThemeBackground } from '@/components/backgrounds/ThemeBackground'
import { AppTabBar } from '@/components/AppTabBar'
import { AppHeader } from '@/components/AppHeader'
import { AppSidebar } from '@/components/AppSidebar'

const SIDEBAR_BREAKPOINT = 900

export default function AppLayout() {
  const { session, isLoading } = useAuthContext()
  const { theme, isDarkMode } = useTheme()
  const c = theme.colors
  const { width } = useWindowDimensions()

  // Show sidebar only on web at tablet/desktop widths
  const showSidebar = Platform.OS === 'web' && width >= SIDEBAR_BREAKPOINT

  if (isLoading)
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: c.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator
          accessibilityLabel="Opening your workspace"
          color={c.accent}
        />
      </View>
    )
  if (!session) return <Redirect href="/(auth)/sign-in" />

  return (
    <ThemeBackground>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={c.bg}
      />
      <View style={[styles.root, showSidebar && styles.rootWide]}>
        {showSidebar && <AppSidebar />}
        <View style={styles.content}>
          <AppHeader />
          <Tabs
            tabBar={
              showSidebar ? () => null : (props) => <AppTabBar {...props} />
            }
            screenOptions={{ headerShown: false }}
          >
            <Tabs.Screen name="dashboard" />
            <Tabs.Screen name="characters" />
            <Tabs.Screen name="campaigns" />
            <Tabs.Screen name="combat" />
            <Tabs.Screen name="notes" />
            {/* Combat lives in Tools on mobile; Profile is available from the header. */}
            <Tabs.Screen name="tools" />
            <Tabs.Screen name="profile" />
          </Tabs>
        </View>
      </View>
    </ThemeBackground>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  rootWide: { flexDirection: 'row' },
  content: { flex: 1 },
})
