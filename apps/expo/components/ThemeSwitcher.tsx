import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { useTheme } from '@/hooks/useTheme'
import { DESIGN_TOKENS } from '@/constants/designTokens'

export function ThemeSwitcher() {
  const { theme, themeKey, setThemeKey } = useTheme()
  const c = theme.colors, b = theme.borders

  return (
    <View style={[styles.bar, { backgroundColor: 'rgba(0,0,0,0.32)', borderColor: c.border }]}>
      <Text style={[styles.label, { color: c.textMuted }]}>THEME</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {(Object.entries(DESIGN_TOKENS) as [string, typeof theme][]).map(([key, t]) => {
          const active = themeKey === key
          return (
            <TouchableOpacity key={key} onPress={() => setThemeKey(key as any)}
              style={[styles.btn, { borderRadius: b.sm, borderColor: active ? t.colors.accent : c.border, backgroundColor: active ? t.colors.primary + '33' : 'transparent' }]}
              accessibilityRole="button" accessibilityLabel={`Switch to ${t.name} theme`}
            >
              <Text style={styles.emoji}>{t.emoji}</Text>
              <Text style={[styles.btnLabel, { color: active ? t.colors.accent : c.textMuted }]}>{t.name}</Text>
            </TouchableOpacity>
          )
        })}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  bar:      { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, paddingVertical: 8, paddingHorizontal: 14, gap: 10 },
  label:    { fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', minWidth: 36 },
  row:      { flexDirection: 'row', gap: 6, alignItems: 'center' },
  btn:      { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1 },
  emoji:    { fontSize: 14 },
  btnLabel: { fontSize: 12, fontWeight: '600' },
})
