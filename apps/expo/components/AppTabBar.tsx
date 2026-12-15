import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { router } from 'expo-router'
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '@/hooks/useTheme'
const ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: 'grid-outline' as const },
  { key: 'campaigns', label: 'Campaigns', icon: 'book-outline' as const },
  { key: 'characters', label: 'Characters', icon: 'people-outline' as const },
  { key: 'notes', label: 'Notes', icon: 'document-text-outline' as const },
  { key: 'tools', label: 'Tools', icon: 'dice-outline' as const },
]
export function AppTabBar({ state, navigation }: BottomTabBarProps) {
  const { theme } = useTheme()
  const c = theme.colors
  const insets = useSafeAreaInsets()
  return (
    <View
      accessibilityRole="tablist"
      style={[
        s.bar,
        {
          backgroundColor: c.surface,
          borderTopColor: c.border + '77',
          paddingBottom: Math.max(insets.bottom, 6),
        },
      ]}
    >
      {ITEMS.map((item) => {
        const index = state.routes.findIndex((route) => route.name === item.key)
        if (index < 0) return null
        const route = state.routes[index],
          active =
            state.index === index ||
            (item.key === 'tools' &&
              state.routes[state.index]?.name === 'combat')
        return (
          <TouchableOpacity
            key={item.key}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: active }}
            style={s.tab}
            onPress={() => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              })
              if (!event.defaultPrevented) {
                // Handle the index route ourselves, including a reselected tab.
                event.preventDefault()
                router.navigate(`/(app)/${item.key}` as never)
              }
            }}
          >
            <View
              style={[
                s.icon,
                { backgroundColor: active ? c.primary + '24' : 'transparent' },
              ]}
            >
              <Ionicons
                name={item.icon}
                size={20}
                color={active ? c.accent : c.textMuted}
              />
            </View>
            <Text
              style={{
                color: active ? c.accent : c.textMuted,
                fontSize: 10,
                fontWeight: active ? '600' : '400',
              }}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}
const s = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 7,
    paddingHorizontal: 6,
  },
  tab: { flex: 1, alignItems: 'center', gap: 3, minHeight: 52 },
  icon: {
    width: 46,
    height: 29,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
