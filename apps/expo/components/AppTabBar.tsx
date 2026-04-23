import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native'
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import { LinearGradient } from 'expo-linear-gradient'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

const TAB_ICONS: Record<string, string> = {
  dashboard:  '◈',
  campaigns:  '⚔',
  characters: '🧙',
  tools:      '🎲',
  profile:    '🪄',
}

const TAB_LABELS: Record<string, string> = {
  dashboard:  'Home',
  campaigns:  'Campaigns',
  characters: 'Characters',
  tools:      'Dice',
  profile:    'Profile',
}

export function AppTabBar({ state, navigation }: BottomTabBarProps) {
  const { theme } = useTheme()
  const c = theme.colors
  const btn = theme.buttons.gold

  return (
    <View style={[styles.wrapper, { backgroundColor: c.surface, borderTopColor: c.border + '88' }]}>
      {/* Glow line */}
      <View style={[styles.glowLine, { backgroundColor: c.goldMid }]} />

      <View style={styles.row}>
        {state.routes.map((route, index) => {
          // Normalize "profile/index" → "profile", "campaigns/index" → "campaigns", etc.
          const tabKey = route.name.split('/')[0]
          const isFocused = state.index === index
          const isDice = tabKey === 'tools'

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            })
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name)
            }
          }

          if (isDice) {
            return (
              <View key={route.key} style={styles.diceWrap}>
                <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.diceTouchable}>
                  <LinearGradient
                    colors={btn.bg as [string, string]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                    style={[
                      styles.diceBtn,
                      isFocused && { shadowColor: c.goldMid, shadowOpacity: 0.7, shadowRadius: 12, shadowOffset: { width: 0, height: 0 }, elevation: 12 },
                    ]}
                  >
                    <Text style={styles.diceIcon}>{TAB_ICONS.tools}</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <Text style={[styles.diceLabel, { color: isFocused ? c.goldMid : c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                  {TAB_LABELS.tools}
                </Text>
              </View>
            )
          }

          return (
            <TouchableOpacity
              key={route.key}
              style={styles.tab}
              onPress={onPress}
              activeOpacity={0.7}
            >
              <View style={styles.tabInner}>
                <Text style={[styles.tabIcon, { opacity: isFocused ? 1 : 0.45 }]}>
                  {TAB_ICONS[tabKey] ?? '●'}
                </Text>
                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: isFocused ? c.goldMid : c.textMuted,
                      fontFamily: theme.fonts.caption.family,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {TAB_LABELS[tabKey] ?? tabKey}
                </Text>
                {isFocused && (
                  <View style={[styles.activeDot, { backgroundColor: c.goldMid }]} />
                )}
              </View>
            </TouchableOpacity>
          )
        })}
      </View>

      {/* Bottom safe area fill */}
      {Platform.OS === 'ios' && (
        <View style={[styles.safeArea, { backgroundColor: c.surface }]} />
      )}
    </View>
  )
}

const DICE_SIZE = 60

const styles = StyleSheet.create({
  wrapper:     { borderTopWidth: 1, position: 'relative' },
  glowLine:    { height: 1, opacity: 0.25, width: '100%' },
  row:         { flexDirection: 'row', alignItems: 'flex-end', height: 64, paddingHorizontal: SPACING.sm },
  tab:         { flex: 1, alignItems: 'center', justifyContent: 'center', height: 64 },
  tabInner:    { alignItems: 'center', gap: 3, position: 'relative', paddingTop: 8 },
  tabIcon:     { fontSize: 22 },
  tabLabel:    { fontSize: 9, letterSpacing: 1.5, textTransform: 'uppercase' },
  activeDot:   { width: 4, height: 4, borderRadius: 2, marginTop: 1 },
  diceWrap:    { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 6 },
  diceTouchable: { marginBottom: 2 },
  diceBtn:     {
    width: DICE_SIZE, height: DICE_SIZE, borderRadius: DICE_SIZE / 2,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: -16,
    ...Platform.select({ ios: { shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 8, shadowOffset: { width: 0, height: -2 } }, android: { elevation: 10 } }),
  },
  diceIcon:    { fontSize: 26 },
  diceLabel:   { fontSize: 9, letterSpacing: 1.5, textTransform: 'uppercase', marginTop: 20 },
  safeArea:    { height: 20 },
})
