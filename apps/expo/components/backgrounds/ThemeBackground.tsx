import { View, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useTheme } from '@/hooks/useTheme'

/** Quiet, deterministic backdrop; no perpetual motion behind reading or forms. */
export function ThemeBackground({ children }: { children?: React.ReactNode }) {
  const { theme } = useTheme()
  const g = theme.gradients
  return (
    <View style={styles.wrap}>
      <LinearGradient colors={[g.bgRadial1, g.bgRadial2, g.bgBase]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={styles.childWrap}>{children}</View>
    </View>
  )
}
const styles = StyleSheet.create({
  wrap: { flex: 1, position: 'relative' },
  childWrap: { flex: 1 },
})
