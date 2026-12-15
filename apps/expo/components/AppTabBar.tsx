import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native'
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/hooks/useTheme'

type IoniconName = React.ComponentProps<typeof Ionicons>['name']

const TAB_CONFIG: Record<string, { label: string; icon: IoniconName; iconActive: IoniconName }> = {
  dashboard:  { label: 'Dashboard',  icon: 'home-outline',          iconActive: 'home' },
  characters: { label: 'Characters', icon: 'person-outline',         iconActive: 'person' },
  campaigns:  { label: 'Campaigns',  icon: 'book-outline',           iconActive: 'book' },
  combat:     { label: 'Combat',     icon: 'flash-outline',          iconActive: 'flash' },
  notes:      { label: 'Notes',      icon: 'document-text-outline',  iconActive: 'document-text' },
  profile:    { label: 'Profile',    icon: 'settings-outline',       iconActive: 'settings' },
}

export function AppTabBar({ state, navigation }: BottomTabBarProps) {
  const { theme } = useTheme()
  const c = theme.colors

  return (
    <View style={[styles.wrapper, { backgroundColor: c.surface, borderTopColor: c.border + '44' }]}>
      <View style={styles.row}>
        {state.routes.map((route, index) => {
          const tabKey = route.name.split('/')[0]
          const config = TAB_CONFIG[tabKey]
          if (!config) return null
          const isFocused = state.index === index

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
            if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name)
          }

          return (
            <TouchableOpacity key={route.key} accessibilityRole="tab" accessibilityLabel={config.label} accessibilityState={{ selected: isFocused }} style={styles.tab} onPress={onPress} activeOpacity={0.7}>
              <Ionicons
                name={isFocused ? config.iconActive : config.icon}
                size={22}
                color={isFocused ? c.accent : c.textMuted}
              />
              <Text
                style={[styles.label, { color: isFocused ? c.accent : c.textMuted, fontFamily: theme.fonts.caption.family }]}
                numberOfLines={1}
              >
                {config.label}
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>
      {Platform.OS === 'ios' && <View style={[styles.safeArea, { backgroundColor: c.surface }]} />}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper:  { borderTopWidth: 1 },
  row:      { flexDirection: 'row', height: 60 },
  tab:      { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  label:    { fontSize: 10, letterSpacing: 0.3 },
  safeArea: { height: 20 },
})
