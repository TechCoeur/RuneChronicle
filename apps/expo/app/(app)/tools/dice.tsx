import { useState } from 'react'
import { View, Text, TouchableOpacity, TextInput, ScrollView, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

type DieSides = 4 | 6 | 8 | 10 | 12 | 20 | 100

interface RollResult {
  sides: DieSides
  dice: number[]
  modifier: number
  total: number
  timestamp: number
}

interface ThemePalette {
  bg: string
  border: string
  borderStrong: string
  text: string
  textMuted: string
  textFaint: string
  accent: string
}

const DIE_TYPES: DieSides[] = [4, 6, 8, 10, 12, 20, 100]
const MAX_HISTORY = 10

function rollDice(sides: DieSides, count: number, modifier: number): RollResult {
  const dice = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1)
  const total = dice.reduce((a, b) => a + b, 0) + modifier
  return { sides, dice, modifier, total, timestamp: Date.now() }
}

function getResultColor(sides: DieSides, total: number, count: number, palette: ThemePalette): string {
  const max = sides * count
  const min = count
  const pct = (total - min) / (max - min || 1)
  if (pct >= 0.85) return palette.accent
  if (pct <= 0.15) return '#EF4444'
  return palette.text
}

function DieButton({
  sides,
  selected,
  onPress,
  palette,
}: {
  sides: DieSides
  selected: boolean
  onPress: () => void
  palette: ThemePalette
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.dieButton,
        {
          backgroundColor: selected ? `${palette.accent}20` : palette.bg,
          borderWidth: selected ? 1.5 : 1,
          borderColor: selected ? palette.accent : palette.border,
        },
      ]}
      activeOpacity={0.8}
    >
      <Text style={[styles.dieLabel, { color: selected ? palette.accent : palette.textMuted }]}>d{sides}</Text>
    </TouchableOpacity>
  )
}

function HistoryCard({
  result,
  palette,
}: {
  result: RollResult
  palette: ThemePalette
}) {
  const modStr =
    result.modifier > 0
      ? `+${result.modifier}`
      : result.modifier < 0
        ? `${result.modifier}`
        : ''

  return (
    <View style={[styles.historyCard, { backgroundColor: palette.bg, borderColor: palette.border }]}>
      <Text style={[styles.historyType, { color: palette.textFaint }]}>d{result.sides}{modStr}</Text>
      <Text style={[styles.historyBreakdown, { color: palette.textMuted }]}>[{result.dice.join(', ')}]{modStr}</Text>
      <Text style={[styles.historyTotal, { color: palette.text }]}>{result.total}</Text>
    </View>
  )
}

export default function DiceRollerScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders

  const palette: ThemePalette = {
    bg: c.surface,
    border: `${c.border}66`,
    borderStrong: `${c.border}AA`,
    text: c.text,
    textMuted: c.textMuted,
    textFaint: c.textFaint,
    accent: c.goldMid,
  }

  const [selectedDie, setSelectedDie] = useState<DieSides>(20)
  const [modifier, setModifier] = useState(0)
  const [modifierInput, setModifierInput] = useState('0')
  const [numDice, setNumDice] = useState(1)
  const [lastResult, setLastResult] = useState<RollResult | null>(null)
  const [history, setHistory] = useState<RollResult[]>([])

  function handleRoll() {
    const result = rollDice(selectedDie, numDice, modifier)
    setLastResult(result)
    setHistory((prev) => [result, ...prev].slice(0, MAX_HISTORY))
  }

  function handleModifierChange(text: string) {
    setModifierInput(text)
    const parsed = parseInt(text, 10)
    if (!Number.isNaN(parsed)) setModifier(parsed)
    else if (text === '' || text === '-') setModifier(0)
  }

  const resultColor = lastResult
    ? getResultColor(lastResult.sides, lastResult.total, lastResult.dice.length, palette)
    : c.text

  const isNatural20 = lastResult?.sides === 20 && lastResult.dice.length === 1 && lastResult.dice[0] === 20
  const isNatural1 = lastResult?.sides === 20 && lastResult.dice.length === 1 && lastResult.dice[0] === 1

  return (
    <ScrollView
      style={[styles.fill, { backgroundColor: c.bg }]}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: c.gem, fontFamily: theme.fonts.heading.family }]}>Dice Roller</Text>

      <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Choose a Die</Text>
      <View style={styles.diceGrid}>
        {DIE_TYPES.map((sides) => (
          <DieButton
            key={sides}
            sides={sides}
            selected={selectedDie === sides}
            onPress={() => setSelectedDie(sides)}
            palette={palette}
          />
        ))}
      </View>

      <View style={styles.controlsRow}>
        <View style={styles.controlCol}>
          <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Number of Dice</Text>
          <View style={[styles.stepper, { backgroundColor: palette.bg, borderColor: palette.border }]}>
            <TouchableOpacity onPress={() => setNumDice((n) => Math.max(1, n - 1))} disabled={numDice <= 1} hitSlop={8}>
              <Text style={[styles.stepperAction, { color: numDice <= 1 ? palette.textFaint : palette.accent }]}>-</Text>
            </TouchableOpacity>
            <Text style={[styles.stepperValue, { color: c.text }]}>{numDice}</Text>
            <TouchableOpacity onPress={() => setNumDice((n) => Math.min(10, n + 1))} disabled={numDice >= 10} hitSlop={8}>
              <Text style={[styles.stepperAction, { color: numDice >= 10 ? palette.textFaint : palette.accent }]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.controlCol}>
          <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Modifier</Text>
          <TextInput
            style={[styles.modInput, { backgroundColor: palette.bg, borderColor: palette.border, color: c.text }]}
            value={modifierInput}
            onChangeText={handleModifierChange}
            keyboardType="numbers-and-punctuation"
            placeholder="0"
            placeholderTextColor={palette.textFaint}
            selectTextOnFocus
          />
        </View>
      </View>

      <Text style={[styles.summary, { color: c.textMuted }]}>
        {numDice}d{selectedDie}
        {modifier > 0 ? ` + ${modifier}` : modifier < 0 ? ` - ${Math.abs(modifier)}` : ''}
      </Text>

      <TouchableOpacity
        style={[styles.rollButton, { backgroundColor: c.goldMid, borderRadius: b.lg }]}
        onPress={handleRoll}
        activeOpacity={0.8}
      >
        <View style={styles.rollContent}>
          <Ionicons name="dice" size={22} color={c.bg} />
          <Text style={[styles.rollText, { color: c.bg, fontFamily: theme.fonts.btn.family }]}>Roll</Text>
        </View>
      </TouchableOpacity>

      {lastResult && (
        <View style={[styles.resultCard, { backgroundColor: palette.bg, borderColor: palette.borderStrong, borderRadius: b.lg }]}>
          {isNatural20 && <Text style={[styles.flagText, { color: c.goldMid }]}>Natural 20!</Text>}
          {isNatural1 && <Text style={[styles.flagText, { color: '#EF4444' }]}>Critical Fail!</Text>}
          <Text style={[styles.resultTotal, { color: resultColor }]}>{lastResult.total}</Text>
          <Text style={[styles.resultBreakdown, { color: c.textMuted }]}>
            [{lastResult.dice.join(' + ')}]
            {lastResult.modifier !== 0 ? ` ${lastResult.modifier > 0 ? '+' : ''}${lastResult.modifier}` : ''}
          </Text>
        </View>
      )}

      {history.length > 0 && (
        <View>
          <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Recent Rolls</Text>
          <View style={styles.historyList}>
            {history.map((result) => (
              <HistoryCard key={result.timestamp} result={result} palette={palette} />
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: { padding: SPACING.xl, paddingBottom: SPACING.xxxl },
  title: { fontSize: 26, fontWeight: '800', marginBottom: SPACING.xl },
  sectionLabel: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    marginBottom: SPACING.sm,
    fontWeight: '600',
  },
  diceGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.xl },
  dieButton: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dieLabel: { fontSize: 16, fontWeight: '700' },
  controlsRow: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.lg },
  controlCol: { flex: 1 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  stepperAction: { fontSize: 22, fontWeight: '700', lineHeight: 24 },
  stepperValue: { fontSize: 20, fontWeight: '700', width: 30, textAlign: 'center' },
  modInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  summary: { textAlign: 'center', marginBottom: SPACING.md, fontSize: 13 },
  rollButton: { paddingVertical: SPACING.md, alignItems: 'center', marginBottom: SPACING.lg },
  rollContent: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  rollText: { fontSize: 18, fontWeight: '700', letterSpacing: 1 },
  resultCard: { borderWidth: 1, padding: SPACING.xl, alignItems: 'center', marginBottom: SPACING.lg },
  flagText: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.6, marginBottom: SPACING.xs, fontWeight: '700' },
  resultTotal: { fontSize: 72, lineHeight: 82, fontWeight: '800' },
  resultBreakdown: { fontSize: 13, textAlign: 'center' },
  historyList: { gap: SPACING.sm },
  historyCard: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  historyType: { fontSize: 12, width: 56, fontWeight: '500' },
  historyBreakdown: { fontSize: 12, flex: 1 },
  historyTotal: { fontSize: 16, fontWeight: '700' },
})
