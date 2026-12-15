import { useState } from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import { useTheme } from '@/hooks/useTheme'
import { BrandMark } from '../BrandMark'
import {
  ActionButton,
  FilterChips,
  SectionHeading,
  Surface,
} from './WorkspaceUI'
export function QuickRoll() {
  const { theme } = useTheme()
  const c = theme.colors
  const [die, setDie] = useState('20'),
    [modifier, setModifier] = useState(0),
    [result, setResult] = useState<number | null>(null),
    [history, setHistory] = useState<string[]>([])
  function roll() {
    const value = Math.floor(Math.random() * Number(die)) + 1
    setResult(value)
    setHistory((previous) =>
      [
        `d${die}: ${value} ${modifier >= 0 ? '+' : '−'} ${Math.abs(modifier)} = ${value + modifier}`,
        ...previous,
      ].slice(0, 3),
    )
  }
  return (
    <Surface>
      <SectionHeading
        title="A little fate"
        description="A quick roll, without leaving your story."
      />
      <FilterChips
        value={die}
        onChange={(value) => {
          setDie(value)
          setResult(null)
        }}
        options={['20', '12', '10', '8', '6', '4'].map((value) => ({
          value,
          label: `d${value}`,
        }))}
      />
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 8,
        }}
      >
        <BrandMark
          size={112}
          rune={false}
          color={c.goldMid}
          facetColor={c.border}
        />
        <View style={{ position: 'absolute', alignItems: 'center' }}>
          <Text
            style={{
              color: c.text,
              fontSize: 32,
              fontFamily: theme.fonts.heading.family,
            }}
          >
            {result ?? '—'}
          </Text>
        </View>
      </View>
      <Text
        accessibilityLiveRegion="polite"
        style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}
      >
        {result === null
          ? 'Ready when you are.'
          : `Total: ${result + modifier}`}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {[-1, 1].map((direction, index) => (
            <View
              key={direction}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
            >
              {index === 1 && (
                <Text
                  accessibilityLabel="Quick roll modifier"
                  style={{
                    color: c.text,
                    fontSize: 14,
                    minWidth: 20,
                    textAlign: 'center',
                  }}
                >
                  {modifier >= 0 ? `+${modifier}` : modifier}
                </Text>
              )}
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={
                  direction < 0
                    ? 'Decrease quick roll modifier'
                    : 'Increase quick roll modifier'
                }
                onPress={() => {
                  setModifier((value) => value + direction)
                  setResult(null)
                }}
                style={{
                  borderWidth: 1,
                  borderColor: c.border,
                  width: 34,
                  height: 36,
                  borderRadius: 8,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: c.text, fontSize: 20 }}>
                  {direction < 0 ? '−' : '+'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
        <ActionButton label="Roll" icon="dice-outline" onPress={roll} />
      </View>
      {history.length > 0 && (
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: c.border + '66',
            paddingTop: 12,
            gap: 5,
          }}
        >
          {history.map((entry, index) => (
            <Text key={index} style={{ color: c.textFaint, fontSize: 11 }}>
              {entry}
            </Text>
          ))}
        </View>
      )}
    </Surface>
  )
}
