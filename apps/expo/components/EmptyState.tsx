import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

interface Props {
  icon: keyof typeof Ionicons.glyphMap
  title: string
  subtitle: string
  action?: { label: string; onPress: () => void }
}

export function EmptyState({ icon, title, subtitle, action }: Props) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  return (
    <View style={styles.wrap}>
      <Ionicons name={icon} size={56} color={c.textFaint} />
      <Text style={[styles.title, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>{subtitle}</Text>
      {action && (
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: c.goldMid, borderRadius: b.md }]}
          onPress={action.onPress}
        >
          <Text style={[styles.btnText, { color: c.bg, fontFamily: theme.fonts.btn.family }]}>{action.label}</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap:     { alignItems: 'center', justifyContent: 'center', paddingVertical: SPACING.xxxl, paddingHorizontal: SPACING.xl, gap: SPACING.md },
  title:    { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  subtitle: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  btn:      { marginTop: SPACING.sm, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md },
  btnText:  { fontSize: 13, fontWeight: '700', letterSpacing: 1 },
})
