import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

interface Props {
  current: number
  max: number
  onHpChange: (newHp: number) => void
  size?: 'sm' | 'md'
}

function getBarColor(pct: number): string {
  if (pct > 0.5) return '#10B981'
  if (pct > 0.25) return '#F59E0B'
  return '#EF4444'
}

export function HPTracker({ current, max, onHpChange, size = 'md' }: Props) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const safeMax = max > 0 ? max : 1
  const pct = Math.max(0, Math.min(1, current / safeMax))
  const barColor = getBarColor(pct)
  const isSmall = size === 'sm'
  const btnSize = isSmall ? 20 : 28

  return (
    <View style={{ gap: isSmall ? 2 : 4 }}>
      <View style={styles.row}>
        <TouchableOpacity
          onPress={() => onHpChange(Math.max(0, current - 1))}
          style={[styles.btn, { width: btnSize, height: btnSize, borderColor: c.border, backgroundColor: c.surface, borderRadius: b.sm }]}
          hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        >
          <Text style={[styles.btnText, { color: c.textMuted, fontSize: isSmall ? 11 : 16 }]}>−</Text>
        </TouchableOpacity>

        <Text style={[styles.hpText, { fontSize: isSmall ? 11 : 13 }]}>
          <Text style={{ color: barColor, fontWeight: '700' }}>{current}</Text>
          <Text style={{ color: c.textMuted }}> / {max} HP</Text>
        </Text>

        <TouchableOpacity
          onPress={() => onHpChange(Math.min(max, current + 1))}
          style={[styles.btn, { width: btnSize, height: btnSize, borderColor: c.border, backgroundColor: c.surface, borderRadius: b.sm }]}
          hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        >
          <Text style={[styles.btnText, { color: c.textMuted, fontSize: isSmall ? 11 : 16 }]}>+</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.track, { height: isSmall ? 4 : 6, backgroundColor: c.border + '55', borderRadius: b.full }]}>
        <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: barColor, borderRadius: b.full }]} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row:   { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  btn:   { borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontWeight: '700', lineHeight: undefined },
  hpText:  { flex: 1 },
  track:   { width: '100%', overflow: 'hidden' },
  fill:    { height: '100%' },
})
