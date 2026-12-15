import { useState, useCallback } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { router } from 'expo-router'
import { BrandMark } from '@/components/BrandMark'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

type DieSides = 4 | 6 | 8 | 10 | 12 | 20 | 100

interface RollResult {
  sides: DieSides
  roll: number
  modifier: number
  total: number
  timestamp: number
}

const DIE_TYPES: { sides: DieSides; label: string }[] = [
  { sides: 20,  label: 'd20' },
  { sides: 12,  label: 'd12' },
  { sides: 10,  label: 'd10' },
  { sides: 8,   label: 'd8'  },
  { sides: 6,   label: 'd6'  },
  { sides: 4,   label: 'd4'  },
  { sides: 100, label: '%'   },
]

function rollD(sides: DieSides): number {
  return Math.floor(Math.random() * sides) + 1
}

function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000)
  if (s < 60) return `${s}s ago`
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  return `${Math.floor(s / 3600)}h ago`
}

// ─── D20 SVG wireframe ─────────────────────────────────────────────────────────

function D20Shape({ size, strokeColor, accentColor, value, maxValue }: {
  size: number
  strokeColor: string
  accentColor: string
  value: number | null
  maxValue: number
}) {
  const isMax = value === maxValue
  const color = isMax ? accentColor : strokeColor
  return <BrandMark size={size} color={color} facetColor={accentColor} rune={false} />
}

// ─── Main screen ───────────────────────────────────────────────────────────────

export default function DiceRollerScreen() {
  const insets = useSafeAreaInsets()
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const [selectedDie, setSelectedDie] = useState<DieSides>(20)
  const [modifier, setModifier] = useState(0)
  const [lastResult, setLastResult] = useState<RollResult | null>(null)
  const [history, setHistory] = useState<RollResult[]>([])

  const handleRoll = useCallback(() => {
    const roll = rollD(selectedDie)
    const total = roll + modifier
    const result: RollResult = { sides: selectedDie, roll, modifier, total, timestamp: Date.now() }
    setLastResult(result)
    setHistory((prev) => [result, ...prev].slice(0, 8))
  }, [selectedDie, modifier])

  const isNat20 = lastResult?.sides === 20 && lastResult.roll === 20
  const isNat1  = lastResult?.sides === 20 && lastResult.roll === 1
  const resultColor = isNat20 ? c.success : isNat1 ? c.danger : c.text

  const DIE_SIZE = 180

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      {/* ── Screen header ── */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.sm, backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
        <Text style={[styles.screenTitle, { color: c.text, fontFamily: theme.fonts.caption.family }]}>
          ROLL DICE (QUICK)
        </Text>
      </View>

      <ScrollView
        style={styles.fill}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Card ── */}
        <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border + '66', borderRadius: b.xl ?? 20 }]}>
          {/* Card header */}
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Roll Dice</Text>
            <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close" size={22} color={c.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Die type pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillRow}>
            {DIE_TYPES.map(({ sides, label }) => {
              const active = sides === selectedDie
              return (
                <TouchableOpacity
                  key={sides}
                  style={[styles.diePill, { backgroundColor: active ? c.primary : 'transparent', borderColor: active ? c.primary : c.border }]}
                  onPress={() => { setSelectedDie(sides); setLastResult(null) }}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.diePillText, { color: active ? '#fff' : c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </ScrollView>

          {/* Die visualization */}
          <View style={styles.dieWrapper}>
            <D20Shape
              size={DIE_SIZE}
              strokeColor={c.goldMid}
              accentColor={c.accent}
              value={lastResult?.roll ?? null}
              maxValue={selectedDie}
            />

            {/* Number overlay */}
            <View style={styles.dieOverlay} pointerEvents="none">
              {lastResult ? (
                <>
                  <Text style={[styles.dieNumber, { color: resultColor, fontFamily: theme.fonts.display?.family ?? theme.fonts.heading.family }]}>
                    {lastResult.roll}
                  </Text>
                  {lastResult.modifier !== 0 && (
                    <Text style={[styles.dieModInner, { color: c.accent }]}>
                      {lastResult.modifier > 0 ? `+${lastResult.modifier}` : `${lastResult.modifier}`}
                    </Text>
                  )}
                </>
              ) : (
                <Ionicons name="dice-outline" size={40} color={c.textFaint} />
              )}
            </View>
          </View>

          {/* Result total */}
          {lastResult ? (
            <View style={styles.resultRow}>
              {lastResult.modifier !== 0 && (
                <Text style={[styles.modDisplay, { color: c.accent }]}>
                  {lastResult.modifier > 0 ? `+${lastResult.modifier}` : `${lastResult.modifier}`}
                </Text>
              )}
              <Text style={[styles.totalText, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
                Total: {lastResult.total}
              </Text>
            </View>
          ) : (
            <Text style={[styles.rollHint, { color: c.textFaint }]}>Tap Roll to begin</Text>
          )}

          {/* Roll history */}
          {history.length > 0 && (
            <View style={[styles.historySection, { borderTopColor: c.border + '44' }]}>
              <Text style={[styles.historyLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                Roll History
              </Text>
              {history.slice(0, 3).map((r) => {
                const modStr = r.modifier > 0 ? ` + ${r.modifier}` : r.modifier < 0 ? ` - ${Math.abs(r.modifier)}` : ''
                return (
                  <View key={r.timestamp} style={styles.historyRow}>
                    <Text style={[styles.historyEntry, { color: c.text }]}>
                      {r.roll}{modStr}
                    </Text>
                    {r.modifier !== 0 && (
                      <Text style={[styles.historyTotal, { color: c.textMuted }]}> = {r.total}</Text>
                    )}
                    <Text style={[styles.historyTime, { color: c.textFaint }]}>{timeAgo(r.timestamp)}</Text>
                  </View>
                )
              })}
            </View>
          )}

          {/* Modifier + Roll button */}
          <View style={[styles.controlBar, { borderTopColor: c.border + '44' }]}>
            <View style={styles.modifierGroup}>
              <Text style={[styles.modifierLabel, { color: c.textMuted }]}>Modifier</Text>
              <View style={styles.stepperRow}>
                <TouchableOpacity
                  style={[styles.stepBtn, { borderColor: c.border }]}
                  onPress={() => setModifier((m) => m - 1)}
                  hitSlop={8}
                >
                  <Text style={[styles.stepBtnText, { color: c.text }]}>−</Text>
                </TouchableOpacity>
                <Text style={[styles.modValue, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
                  {modifier}
                </Text>
                <TouchableOpacity
                  style={[styles.stepBtn, { borderColor: c.border }]}
                  onPress={() => setModifier((m) => m + 1)}
                  hitSlop={8}
                >
                  <Text style={[styles.stepBtnText, { color: c.text }]}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.rollBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
              accessibilityRole="button"
              accessibilityLabel={`Roll d${selectedDie}`}
              onPress={handleRoll}
              activeOpacity={0.85}
            >
              <Text style={[styles.rollBtnText, { fontFamily: theme.fonts.btn.family }]}>Roll</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  fill:           { flex: 1 },
  header:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, borderBottomWidth: 1 },
  screenTitle:    { fontSize: 11, fontWeight: '700', letterSpacing: 2.5, textTransform: 'uppercase' },
  scroll:         { paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg },
  // Card
  card:           { borderWidth: 1, overflow: 'hidden' },
  cardHeader:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg, paddingBottom: SPACING.md },
  cardTitle:      { fontSize: 20, fontWeight: '800' },
  // Die pills
  pillRow:        { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, gap: SPACING.sm },
  diePill:        { borderWidth: 1, borderRadius: 8, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm - 2 },
  diePillText:    { fontSize: 13, fontWeight: '700' },
  // Die visualization
  dieWrapper:     { alignItems: 'center', justifyContent: 'center', marginVertical: SPACING.sm, position: 'relative' },
  dieOverlay:     { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  dieNumber:      { fontSize: 64, fontWeight: '900', lineHeight: 72, textAlign: 'center' },
  dieModInner:    { fontSize: 16, fontWeight: '700', textAlign: 'center', marginTop: -4 },
  // Result
  resultRow:      { alignItems: 'center', paddingBottom: SPACING.md, gap: 2 },
  modDisplay:     { fontSize: 15, fontWeight: '700' },
  totalText:      { fontSize: 18, fontWeight: '800' },
  rollHint:       { textAlign: 'center', fontSize: 13, paddingBottom: SPACING.md },
  // History
  historySection: { borderTopWidth: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.sm },
  historyLabel:   { fontSize: 10, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', marginBottom: SPACING.sm },
  historyRow:     { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  historyEntry:   { fontSize: 14, fontWeight: '600' },
  historyTotal:   { fontSize: 14 },
  historyTime:    { marginLeft: 'auto', fontSize: 11 },
  // Control bar
  controlBar:     { borderTopWidth: 1, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, flexDirection: 'row', alignItems: 'center', gap: SPACING.lg },
  modifierGroup:  { flex: 1, gap: 4 },
  modifierLabel:  { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  stepperRow:     { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  stepBtn:        { width: 32, height: 32, borderWidth: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  stepBtnText:    { fontSize: 20, fontWeight: '300', lineHeight: 28 },
  modValue:       { fontSize: 22, fontWeight: '800', minWidth: 32, textAlign: 'center' },
  rollBtn:        { paddingHorizontal: SPACING.xl + 4, paddingVertical: SPACING.md, alignItems: 'center', justifyContent: 'center' },
  rollBtnText:    { color: '#fff', fontSize: 18, fontWeight: '800' },
})
