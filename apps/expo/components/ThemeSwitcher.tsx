import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { useTheme } from '@/hooks/useTheme'
import { DESIGN_TOKENS, SPACING } from '@/constants/designTokens'

export function ThemeSwitcher() {
  const { theme, themeKey, setThemeKey } = useTheme()
  const c = theme.colors
  const b = theme.borders

  return (
    <View style={[styles.bar, { backgroundColor: 'rgba(0,0,0,0.3)', borderColor: c.border }]}>
      <Text style={[styles.barLabel, { color: c.textMuted }]}>THEME</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {(Object.entries(DESIGN_TOKENS) as [string, typeof theme][]).map(([key, t]) => {
          const active = themeKey === key
          const activeStyle = active
            ? { backgroundColor: t.colors.primary, borderColor: t.colors.accent }
            : { backgroundColor: 'transparent', borderColor: c.border }
          return (
            <TouchableOpacity
              key={key}
              onPress={() => setThemeKey(key as any)}
              style={[styles.btn, { borderRadius: b.radiusSm, borderWidth: b.widthSm }, activeStyle]}
              accessibilityRole="button"
              accessibilityLabel={`Switch to ${t.name} theme`}
              accessibilityState={{ selected: active }}
            >
              <Text style={styles.emoji}>{t.emoji}</Text>
              <Text style={[styles.label, { color: active ? '#fff' : c.textMuted }]}>{t.name}</Text>
            </TouchableOpacity>
          )
        })}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, gap: SPACING.sm },
  barLabel: { fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', minWidth: 36 },
  row: { flexDirection: 'row', gap: SPACING.sm, alignItems: 'center' },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 6 },
  emoji: { fontSize: 14 },
  label: { fontSize: 12, fontWeight: '600' },
})
