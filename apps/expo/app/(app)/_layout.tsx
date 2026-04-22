import { Tabs, Redirect } from 'expo-router'
import { View, Text, StatusBar, StyleSheet } from 'react-native'
import { useAuth } from '@runechronicle/api'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/hooks/useTheme'
import { ThemeBackground } from '@/components/backgrounds/ThemeBackground'
import { AppLogo } from '@/components/AppLogo'
import { AppDivider } from '@/components/AppDivider'
import { SPACING } from '@/constants/designTokens'

export default function AppLayout() {
  const { session } = useAuth()
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  if (!session) return <Redirect href="/(auth)/sign-in" />

  return (
    <ThemeBackground>
      <StatusBar barStyle="light-content" backgroundColor={c.bg} />

      {/* App header */}
      <View style={[styles.header, { paddingTop: 52 }]}>
        <AppLogo size={44} showTitle={false} animate />
        <View style={{ flex: 1 }}>
          <Text style={[styles.appTitle, { color: c.accent }]}>{theme.appTitle}</Text>
          <Text style={[styles.appSub, { color: c.textMuted }]}>{theme.appSub}</Text>
        </View>
      </View>

      <AppDivider glyph={theme.dividerGlyph} style={{ marginHorizontal: SPACING.lg, marginVertical: 4 }} />

      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: c.surface,
            borderTopColor: c.border,
            borderTopWidth: b.thin,
          },
          tabBarActiveTintColor: c.goldMid,
          tabBarInactiveTintColor: c.textMuted,
          tabBarBackground: () => (
            <View style={{ flex: 1, backgroundColor: c.surface, borderTopWidth: b.thin, borderTopColor: c.border }} />
          ),
        }}
      >
        <Tabs.Screen name="campaigns" options={{ title: 'Campaigns', tabBarIcon: ({ color, size }) => <Ionicons name="shield" size={size} color={color} /> }} />
        <Tabs.Screen name="characters" options={{ title: 'Characters', tabBarIcon: ({ color, size }) => <Ionicons name="people" size={size} color={color} /> }} />
        <Tabs.Screen name="tools"      options={{ title: 'Tools',      tabBarIcon: ({ color, size }) => <Ionicons name="dice"   size={size} color={color} /> }} />
        <Tabs.Screen name="profile"    options={{ title: 'Profile',    tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} /> }} />
      </Tabs>
    </ThemeBackground>
  )
}

const styles = StyleSheet.create({
  header:   { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingBottom: SPACING.sm, gap: SPACING.md },
  appTitle: { fontSize: 18, fontWeight: '900', letterSpacing: 1.5 },
  appSub:   { fontSize: 9, letterSpacing: 3, textTransform: 'uppercase', marginTop: 2 },
})
