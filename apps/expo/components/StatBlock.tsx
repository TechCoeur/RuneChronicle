import { View, Text } from 'react-native'
import type { D6Stats } from '@runechronicle/types'

interface Props {
  stats: D6Stats
}

const STAT_KEYS: { key: keyof D6Stats; label: string }[] = [
  { key: 'str', label: 'STR' },
  { key: 'dex', label: 'DEX' },
  { key: 'con', label: 'CON' },
  { key: 'int', label: 'INT' },
  { key: 'wis', label: 'WIS' },
  { key: 'cha', label: 'CHA' },
]

function getModifier(score: number): string {
  const mod = Math.floor((score - 10) / 2)
  return mod >= 0 ? `+${mod}` : `${mod}`
}

export function StatBlock({ stats }: Props) {
  return (
    <View className="flex-row flex-wrap">
      {STAT_KEYS.map(({ key, label }) => (
        <View
          key={key}
          className="w-1/3 items-center py-2 px-1"
          style={{ borderWidth: 1, borderColor: 'rgba(245,230,200,0.1)' }}
        >
          <Text className="text-parchment/60 text-xs font-semibold uppercase tracking-wider mb-0.5">
            {label}
          </Text>
          <Text className="text-parchment font-bold text-lg leading-tight">
            {stats[key]}
          </Text>
          <Text className="text-gold text-xs font-medium">
            {getModifier(stats[key])}
          </Text>
        </View>
      ))}
    </View>
  )
}
