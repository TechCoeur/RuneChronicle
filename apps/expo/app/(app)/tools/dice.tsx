import { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

// ─── Types ────────────────────────────────────────────────────────────────────

type DieSides = 4 | 6 | 8 | 10 | 12 | 20 | 100

interface RollResult {
  sides: DieSides
  dice: number[]
  modifier: number
  total: number
  timestamp: number
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function rollDice(sides: DieSides, count: number, modifier: number): RollResult {
  const dice = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1)
  const total = dice.reduce((a, b) => a + b, 0) + modifier
  return { sides, dice, modifier, total, timestamp: Date.now() }
}

function getResultColor(sides: DieSides, total: number, count: number): string {
  const max = sides * count
  const min = count
  const pct = (total - min) / (max - min || 1)
  if (pct >= 0.85) return '#c9a84c'   // gold — great roll
  if (pct <= 0.15) return '#EF4444'   // red — terrible roll
  return '#f5e6c8'                     // parchment — normal
}

// ─── Die button ───────────────────────────────────────────────────────────────

function DieButton({
  sides,
  selected,
  onPress,
}: {
  sides: DieSides
  selected: boolean
  onPress: () => void
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="items-center justify-center w-14 h-14 rounded-xl"
      style={{
        backgroundColor: selected ? 'rgba(201,168,76,0.2)' : 'rgba(245,230,200,0.05)',
        borderWidth: selected ? 1.5 : 1,
        borderColor: selected ? '#c9a84c' : 'rgba(245,230,200,0.18)',
      }}
    >
      <Text
        className="font-bold text-base"
        style={{ color: selected ? '#c9a84c' : 'rgba(245,230,200,0.6)' }}
      >
        d{sides}
      </Text>
    </TouchableOpacity>
  )
}

// ─── Roll history card ─────────────────────────────────────────────────────────

function HistoryCard({ result }: { result: RollResult }) {
  const modStr =
    result.modifier > 0
      ? `+${result.modifier}`
      : result.modifier < 0
      ? `${result.modifier}`
      : ''

  return (
    <View
      className="rounded-lg px-3 py-2 flex-row items-center gap-3"
      style={{
        backgroundColor: 'rgba(245,230,200,0.04)',
        borderWidth: 1,
        borderColor: 'rgba(245,230,200,0.1)',
      }}
    >
      <Text className="text-parchment/40 text-xs w-12 font-medium">d{result.sides}{modStr}</Text>
      <Text className="text-parchment/60 text-xs flex-1">
        [{result.dice.join(', ')}]{modStr}
      </Text>
      <Text className="text-parchment font-bold text-base">{result.total}</Text>
    </View>
  )
}

// ─── Main screen ───────────────────────────────────────────────────────────────

const DIE_TYPES: DieSides[] = [4, 6, 8, 10, 12, 20, 100]
const MAX_HISTORY = 10

export default function DiceRollerScreen() {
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
    if (!isNaN(parsed)) setModifier(parsed)
    else if (text === '' || text === '-') setModifier(0)
  }

  function incrementDice() {
    setNumDice((n) => Math.min(10, n + 1))
  }

  function decrementDice() {
    setNumDice((n) => Math.max(1, n - 1))
  }

  const resultColor = lastResult
    ? getResultColor(lastResult.sides, lastResult.total, lastResult.dice.length)
    : '#f5e6c8'

  const isNatural20 =
    lastResult?.sides === 20 &&
    lastResult.dice.length === 1 &&
    lastResult.dice[0] === 20
  const isNatural1 =
    lastResult?.sides === 20 &&
    lastResult.dice.length === 1 &&
    lastResult.dice[0] === 1

  return (
    <ScrollView
      className="flex-1 bg-[#0f0520]"
      contentContainerClassName="p-5 pb-12"
      keyboardShouldPersistTaps="handled"
    >
      <Text className="text-parchment text-2xl font-bold mb-6">Dice Roller</Text>

      {/* Die selection */}
      <Text className="text-parchment/50 text-xs uppercase tracking-widest mb-3">Choose a Die</Text>
      <View className="flex-row flex-wrap gap-2 mb-6">
        {DIE_TYPES.map((sides) => (
          <DieButton
            key={sides}
            sides={sides}
            selected={selectedDie === sides}
            onPress={() => setSelectedDie(sides)}
          />
        ))}
      </View>

      {/* Controls row */}
      <View className="flex-row gap-4 mb-6">
        {/* Number of dice */}
        <View className="flex-1">
          <Text className="text-parchment/50 text-xs uppercase tracking-widest mb-2">Number of Dice</Text>
          <View
            className="flex-row items-center justify-between rounded-xl px-3 py-2.5"
            style={{
              backgroundColor: 'rgba(245,230,200,0.05)',
              borderWidth: 1,
              borderColor: 'rgba(245,230,200,0.15)',
            }}
          >
            <TouchableOpacity
              onPress={decrementDice}
              disabled={numDice <= 1}
              hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}
            >
              <Text
                className="font-bold text-xl leading-none"
                style={{ color: numDice <= 1 ? 'rgba(245,230,200,0.2)' : '#c9a84c' }}
              >
                −
              </Text>
            </TouchableOpacity>
            <Text className="text-parchment font-bold text-lg w-6 text-center">{numDice}</Text>
            <TouchableOpacity
              onPress={incrementDice}
              disabled={numDice >= 10}
              hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}
            >
              <Text
                className="font-bold text-xl leading-none"
                style={{ color: numDice >= 10 ? 'rgba(245,230,200,0.2)' : '#c9a84c' }}
              >
                +
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Modifier */}
        <View className="flex-1">
          <Text className="text-parchment/50 text-xs uppercase tracking-widest mb-2">Modifier</Text>
          <TextInput
            className="rounded-xl px-3 py-2.5 text-parchment text-base text-center"
            style={{
              backgroundColor: 'rgba(245,230,200,0.05)',
              borderWidth: 1,
              borderColor: 'rgba(245,230,200,0.15)',
            }}
            value={modifierInput}
            onChangeText={handleModifierChange}
            keyboardType="numbers-and-punctuation"
            placeholder="0"
            placeholderTextColor="rgba(245,230,200,0.3)"
            selectTextOnFocus
          />
        </View>
      </View>

      {/* Roll summary label */}
      <Text className="text-parchment/40 text-sm text-center mb-4">
        {numDice}d{selectedDie}
        {modifier > 0 ? ` + ${modifier}` : modifier < 0 ? ` − ${Math.abs(modifier)}` : ''}
      </Text>

      {/* Roll button */}
      <TouchableOpacity
        className="rounded-2xl py-4 items-center mb-6"
        style={{
          backgroundColor: '#c9a84c',
          shadowColor: '#c9a84c',
          shadowOpacity: 0.4,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 5,
        }}
        onPress={handleRoll}
        activeOpacity={0.8}
      >
        <View className="flex-row items-center gap-2">
          <Ionicons name="dice" size={22} color="#0f0520" />
          <Text className="text-[#0f0520] font-bold text-xl">Roll!</Text>
        </View>
      </TouchableOpacity>

      {/* Result display */}
      {lastResult && (
        <View
          className="rounded-2xl p-5 mb-6 items-center gap-2"
          style={{
            backgroundColor: 'rgba(245,230,200,0.05)',
            borderWidth: 1,
            borderColor: 'rgba(201,168,76,0.3)',
          }}
        >
          {/* Natural annotations */}
          {isNatural20 && (
            <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: '#c9a84c' }}>
              Natural 20!
            </Text>
          )}
          {isNatural1 && (
            <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: '#EF4444' }}>
              Critical Fail!
            </Text>
          )}

          {/* Total */}
          <Text
            className="font-bold"
            style={{ fontSize: 72, lineHeight: 80, color: resultColor }}
          >
            {lastResult.total}
          </Text>

          {/* Breakdown */}
          <Text className="text-parchment/50 text-sm text-center">
            [{lastResult.dice.join(' + ')}]
            {lastResult.modifier !== 0
              ? ` ${lastResult.modifier > 0 ? '+' : ''}${lastResult.modifier}`
              : ''}
          </Text>
        </View>
      )}

      {/* History */}
      {history.length > 0 && (
        <View>
          <Text className="text-parchment/40 text-xs uppercase tracking-widest mb-3">
            Recent Rolls
          </Text>
          <View className="gap-2">
            {history.map((result) => (
              <HistoryCard key={result.timestamp} result={result} />
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  )
}
