import { View, Text, StyleSheet } from 'react-native'
import { useTheme } from '@/hooks/useTheme'

interface Props {
  glyph?: string
  thick?: boolean
  style?: object
}

export function AppDivider({ glyph, thick = false, style }: Props) {
  const { theme } = useTheme()
  const c = theme.colors
  return (
    <View style={[styles.row, style]}>
      <View style={[styles.line, { backgroundColor: c.borderGlow, height: thick ? 1.5 : 1, opacity: 0.4 }]} />
      <Text style={[styles.gem, { color: c.goldMid }]}>{glyph ?? theme.dividerGlyph}</Text>
      <View style={[styles.line, { backgroundColor: c.borderGlow, height: thick ? 1.5 : 1, opacity: 0.4 }]} />
    </View>
  )
}

const styles = StyleSheet.create({
  row:  { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 12 },
  line: { flex: 1 },
  gem:  { fontSize: 14 },
})
