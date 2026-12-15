import { Text, View, StyleSheet } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import artwork from '../../../packages/brand/techcoeur.json'
import { useTheme } from '@/hooks/useTheme'

/** A quiet parent-brand signature using the existing monochrome logo artwork. */
export function TechCoeurEndorsement({ compact = false }: { compact?: boolean }) {
  const { theme, isDarkMode } = useTheme()
  const logo = compact ? artwork.symbol : artwork.horizontal
  const width = compact ? 16 : 96
  const height = compact ? 16 : 36
  return (
    <View style={styles.row} accessible accessibilityRole="image" accessibilityLabel="by TechCoeur">
      {!compact && <Text style={[styles.by, { color: theme.colors.textMuted }]}>by</Text>}
      <Svg width={width} height={height} viewBox={logo.viewBox} opacity={0.62} accessible={false}>
        {logo.paths.map((path, index) => <Path key={index} d={path.d} fill={isDarkMode ? '#FFFFFF' : '#000000'} />)}
      </Svg>
      {compact && <Text style={[styles.by, { color: theme.colors.textMuted }]}>by TechCoeur</Text>}
    </View>
  )
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 0 },
  by: { fontSize: 11, lineHeight: 16 },
})
