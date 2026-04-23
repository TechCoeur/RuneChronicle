import { useEffect, useRef } from 'react'
import { Animated, View, Text, StyleSheet } from 'react-native'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

export interface RollToastData {
  label:    string   // e.g. "STR Save" or "Stealth"
  die:      number   // the raw d20 value
  modifier: number   // signed modifier
  total:    number   // die + modifier
  isCrit:   boolean
  isFumble: boolean
}

interface Props {
  roll: RollToastData | null
}

export function DiceRollToast({ roll }: Props) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const translateY = useRef(new Animated.Value(100)).current
  const opacity    = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (!roll) return

    // Slide up + fade in
    Animated.parallel([
      Animated.spring(translateY, { toValue: 0,   useNativeDriver: true, tension: 120, friction: 8 }),
      Animated.timing(opacity,    { toValue: 1,   useNativeDriver: true, duration: 150 }),
    ]).start()

    // Auto-dismiss after 2.5 s
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, { toValue: 100, useNativeDriver: true, duration: 200 }),
        Animated.timing(opacity,    { toValue: 0,   useNativeDriver: true, duration: 200 }),
      ]).start()
    }, 2500)

    return () => clearTimeout(timer)
  }, [roll])

  if (!roll) return null

  const modStr  = roll.modifier >= 0 ? `+${roll.modifier}` : `${roll.modifier}`
  const accentColor = roll.isCrit
    ? '#22C55E'
    : roll.isFumble
    ? '#EF4444'
    : c.goldMid

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          backgroundColor: c.panel,
          borderColor: accentColor + '88',
          borderRadius: b.lg,
          transform: [{ translateY }],
          opacity,
        },
      ]}
      pointerEvents="none"
    >
      {/* Label */}
      <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
        {roll.label.toUpperCase()}
      </Text>

      {/* Roll breakdown */}
      <View style={styles.row}>
        {/* Die face */}
        <View style={[styles.dieFace, { borderColor: accentColor + '66', backgroundColor: accentColor + '15' }]}>
          <Text style={[styles.dieValue, { color: accentColor, fontFamily: theme.fonts.heading.family }]}>
            {roll.die}
          </Text>
          <Text style={[styles.dieSub, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
            d20
          </Text>
        </View>

        <Text style={[styles.plus, { color: c.textFaint }]}>{modStr}</Text>

        {/* Equals */}
        <Text style={[styles.equals, { color: c.textFaint }]}>=</Text>

        {/* Total */}
        <Text style={[styles.total, { color: accentColor, fontFamily: theme.fonts.display.family }]}>
          {roll.total}
        </Text>
      </View>

      {/* Crit / Fumble banner */}
      {(roll.isCrit || roll.isFumble) && (
        <Text style={[styles.banner, { color: accentColor, fontFamily: theme.fonts.caption.family }]}>
          {roll.isCrit ? '✦ CRITICAL HIT!' : '💀 FUMBLE'}
        </Text>
      )}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  toast:    {
    position: 'absolute',
    bottom: SPACING.xl,
    left: SPACING.xl,
    right: SPACING.xl,
    borderWidth: 1,
    padding: SPACING.md,
    alignItems: 'center',
    gap: SPACING.xs,
    zIndex: 999,
    // Shadows
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  label:    { fontSize: 9, letterSpacing: 2 },
  row:      { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  dieFace:  { width: 52, height: 52, borderWidth: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  dieValue: { fontSize: 22, fontWeight: '800', lineHeight: 26 },
  dieSub:   { fontSize: 8, letterSpacing: 1 },
  plus:     { fontSize: 18, fontWeight: '700' },
  equals:   { fontSize: 18 },
  total:    { fontSize: 40, fontWeight: '900' },
  banner:   { fontSize: 11, fontWeight: '700', letterSpacing: 2, marginTop: 2 },
})
