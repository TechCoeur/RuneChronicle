import { Tabs, Redirect } from 'expo-router'
import { View } from 'react-native'
import { useAuth } from '@runechronicle/api'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/hooks/useTheme'

export default function AppLayout() {
  const { session } = useAuth()
  const { theme } = useTheme()
  const c = theme.colors

  if (!session) return <Redirect href="/(auth)/sign-in" />

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: c.panel,
            borderTopColor: c.border,
          },
          tabBarActiveTintColor: c.gold,
          tabBarInactiveTintColor: c.textMuted,
        }}
      >
        <Tabs.Screen
          name="campaigns"
          options={{
            title: 'Campaigns',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="shield" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="characters"
          options={{
            title: 'Characters',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="people" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="tools"
          options={{
            title: 'Tools',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="dice" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </View>
  )
}
