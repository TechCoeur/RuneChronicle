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
  const symbol = glyph ?? theme.dividerGlyph

  return (
    <View style={[styles.row, style]}>
      <View style={[styles.line, { backgroundColor: c.borderGlow, opacity: 0.4, height: thick ? 1.5 : 1 }]} />
      <Text style={[styles.glyph, { color: c.gold }]}>{symbol}</Text>
      <View style={[styles.line, { backgroundColor: c.borderGlow, opacity: 0.4, height: thick ? 1.5 : 1 }]} />
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 12 },
  line: { flex: 1 },
  glyph: { fontSize: 14 },
})
