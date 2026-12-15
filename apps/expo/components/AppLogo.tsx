import { View, Text, StyleSheet } from 'react-native'
import { useTheme } from '@/hooks/useTheme'
import { BRAND } from '@/constants/brand'
import { BrandMark } from './BrandMark'

interface Props { size?: number; showTitle?: boolean; animate?: boolean }

export function AppLogo({ size = 100, showTitle = true }: Props) {
  const { theme } = useTheme()
  const c = theme.colors
  return (
    <View style={styles.wrap} accessibilityLabel={`${BRAND.name}, ${BRAND.attribution}`} accessible>
      <BrandMark size={size} color={c.goldMid} facetColor={c.accent} fill={c.surface} />
      {showTitle && (
        <View style={styles.titleBlock}>
          <Text style={[styles.title, { color: c.text, fontFamily: theme.fonts.display.family }]}>{BRAND.name}</Text>
          <Text style={[styles.subtitle, { color: c.textMuted }]}>{BRAND.attribution}</Text>
        </View>
      )}
    </View>
  )
}
const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 12 },
  titleBlock: { alignItems: 'center', gap: 6 },
  title: { fontSize: 23, letterSpacing: 0.5, textAlign: 'center' },
  subtitle: { fontSize: 12, letterSpacing: 1, textAlign: 'center' },
})
