import { useEffect, useRef } from 'react'
import { Animated, View, Text, StyleSheet } from 'react-native'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

export interface RolledDie {
  sides: number
  value: number
}

export interface RollToastData {
  label:     string
  formula:   string
  dice:      RolledDie[]
  modifier:  number
  total:     number
  advantage?: { kept: number; dropped: number; mode: 'advantage' | 'disadvantage' } | null
  isCrit:    boolean
  isFumble:  boolean
}

interface Props {
  roll: RollToastData | null
}

export function DiceRollToast({ roll }: Props) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const translateY = useRef(new Animated.Value(120)).current
  const opacity    = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (!roll) return

    Animated.parallel([
      Animated.spring(translateY, { toValue: 0,   useNativeDriver: true, tension: 120, friction: 8 }),
      Animated.timing(opacity,    { toValue: 1,   useNativeDriver: true, duration: 150 }),
    ]).start()

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, { toValue: 120, useNativeDriver: true, duration: 220 }),
        Animated.timing(opacity,    { toValue: 0,   useNativeDriver: true, duration: 220 }),
      ]).start()
    }, 3000)

    return () => clearTimeout(timer)
  }, [roll])

  if (!roll) return null

  const modStr = roll.modifier > 0 ? `+${roll.modifier}` : roll.modifier < 0 ? `${roll.modifier}` : null
  const accentColor = roll.isCrit ? '#22C55E' : roll.isFumble ? '#EF4444' : c.goldMid
  const isAdvDisadv = !!roll.advantage
  const isMultiDice = !isAdvDisadv && roll.dice.length > 1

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
      {/* Label + formula */}
      <View style={styles.labelRow}>
        <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
          {roll.label.toUpperCase()}
        </Text>
        <Text style={[styles.formulaText, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
          ({roll.formula})
        </Text>
      </View>

      {isAdvDisadv && roll.advantage ? (
        /* Advantage / disadvantage: two d20 dice */
        <View style={styles.row}>
          {[
            { val: roll.advantage.kept,    isKept: true  },
            { val: roll.advantage.dropped, isKept: false },
          ].map(({ val, isKept }, i) => (
            <View
              key={i}
              style={[
                styles.advDieFace,
                {
                  borderColor: isKept ? accentColor + '66' : c.border,
                  backgroundColor: isKept ? accentColor + '15' : 'transparent',
                  opacity: isKept ? 1 : 0.38,
                },
              ]}
            >
              <Text style={[styles.advDieValue, { color: isKept ? accentColor : c.textFaint, fontFamily: theme.fonts.heading.family }]}>
                {val}
              </Text>
              <Text style={[styles.dieSub, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>d20</Text>
            </View>
          ))}
          {modStr && <Text style={[styles.plus, { color: c.textFaint }]}>{modStr}</Text>}
          <Text style={[styles.equals, { color: c.textFaint }]}>=</Text>
          <Text style={[styles.total, { color: accentColor, fontFamily: theme.fonts.display.family }]}>{roll.total}</Text>
        </View>
      ) : isMultiDice ? (
        /* Multi-die formula: a chip per die + modifier + total */
        <View style={styles.multiRow}>
          <View style={styles.diceChips}>
            {roll.dice.map((d, i) => (
              <View key={i} style={[styles.dieChip, { backgroundColor: c.surface, borderColor: c.border + '88', borderRadius: b.sm }]}>
                <Text style={[styles.dieChipValue, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{d.value}</Text>
                <Text style={[styles.dieChipLabel, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>d{d.sides}</Text>
              </View>
            ))}
          </View>
          {modStr && <Text style={[styles.plus, { color: c.textFaint }]}>{modStr}</Text>}
          <Text style={[styles.equals, { color: c.textFaint }]}>=</Text>
          <Text style={[styles.total, { color: accentColor, fontFamily: theme.fonts.display.family }]}>{roll.total}</Text>
        </View>
      ) : (
        /* Standard single die */
        <View style={styles.row}>
          <View style={[styles.dieFace, { borderColor: accentColor + '66', backgroundColor: accentColor + '15' }]}>
            <Text style={[styles.dieValue, { color: accentColor, fontFamily: theme.fonts.heading.family }]}>
              {roll.dice[0]?.value ?? 0}
            </Text>
            <Text style={[styles.dieSub, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
              d{roll.dice[0]?.sides ?? 20}
            </Text>
          </View>
          {modStr && <Text style={[styles.plus, { color: c.textFaint }]}>{modStr}</Text>}
          <Text style={[styles.equals, { color: c.textFaint }]}>=</Text>
          <Text style={[styles.total, { color: accentColor, fontFamily: theme.fonts.display.family }]}>{roll.total}</Text>
        </View>
      )}

      {/* Crit / Fumble / Adv mode banner */}
      {roll.isCrit && (
        <Text style={[styles.banner, { color: '#22C55E', fontFamily: theme.fonts.caption.family }]}>
          ✦ CRITICAL HIT!
        </Text>
      )}
      {!roll.isCrit && roll.isFumble && (
        <Text style={[styles.banner, { color: '#EF4444', fontFamily: theme.fonts.caption.family }]}>
          💀 FUMBLE
        </Text>
      )}
      {isAdvDisadv && roll.advantage && !roll.isCrit && !roll.isFumble && (
        <Text style={[styles.banner, { color: roll.advantage.mode === 'advantage' ? '#22C55E' : '#EF4444', fontFamily: theme.fonts.caption.family }]}>
          {roll.advantage.mode === 'advantage' ? '▲ ADVANTAGE' : '▼ DISADVANTAGE'}
        </Text>
      )}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute', bottom: SPACING.xl, left: SPACING.xl, right: SPACING.xl,
    borderWidth: 1, padding: SPACING.md, alignItems: 'center', gap: SPACING.xs, zIndex: 999,
    shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: -4 }, elevation: 10,
  },
  labelRow:    { flexDirection: 'row', gap: SPACING.xs, alignItems: 'center' },
  label:       { fontSize: 9, letterSpacing: 2 },
  formulaText: { fontSize: 9, letterSpacing: 0.5 },
  row:         { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  // Single die
  dieFace:     { width: 52, height: 52, borderWidth: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  dieValue:    { fontSize: 22, fontWeight: '800', lineHeight: 26 },
  dieSub:      { fontSize: 8, letterSpacing: 1 },
  plus:        { fontSize: 18, fontWeight: '700' },
  equals:      { fontSize: 18 },
  total:       { fontSize: 40, fontWeight: '900' },
  banner:      { fontSize: 11, fontWeight: '700', letterSpacing: 2, marginTop: 2 },
  // Advantage / disadvantage
  advDieFace:  { width: 46, height: 46, borderWidth: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  advDieValue: { fontSize: 18, fontWeight: '800', lineHeight: 22 },
  // Multi-dice
  multiRow:     { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flexWrap: 'wrap', justifyContent: 'center' },
  diceChips:    { flexDirection: 'row', gap: SPACING.xs, flexWrap: 'wrap', justifyContent: 'center' },
  dieChip:      { borderWidth: 1, paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs, alignItems: 'center', minWidth: 32 },
  dieChipValue: { fontSize: 15, fontWeight: '800' },
  dieChipLabel: { fontSize: 7, letterSpacing: 1 },
})
