import { View, Text, StyleSheet } from 'react-native'
import type { D6Stats } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

interface Props {
  stats: D6Stats
  level?: number
}

const STAT_KEYS: { key: keyof D6Stats; label: string }[] = [
  { key: 'str', label: 'STR' },
  { key: 'dex', label: 'DEX' },
  { key: 'con', label: 'CON' },
  { key: 'int', label: 'INT' },
  { key: 'wis', label: 'WIS' },
  { key: 'cha', label: 'CHA' },
]

const ABILITY_COLORS: Record<keyof D6Stats, string> = {
  str: '#EF4444',
  dex: '#22C55E',
  con: '#F97316',
  int: '#3B82F6',
  wis: '#14B8A6',
  cha: '#A855F7',
}

function getMod(score: number): string {
  const m = Math.floor((score - 10) / 2)
  return m >= 0 ? `+${m}` : `${m}`
}

function getModNum(score: number): number {
  return Math.floor((score - 10) / 2)
}

function getProfBonus(level: number): number {
  return Math.ceil(level / 4) + 1
}

export function StatBlock({ stats, level = 1 }: Props) {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders

  return (
    <View style={styles.grid}>
      {STAT_KEYS.map(({ key, label }) => {
        const score = stats[key]
        const modNum = getModNum(score)
        const modStr = getMod(score)
        const profBonus = getProfBonus(level)
        const saveTotal = modNum + profBonus
        const saveTotalStr = saveTotal >= 0 ? `+${saveTotal}` : `${saveTotal}`
        const bandColor = ABILITY_COLORS[key]

        return (
          <View
            key={key}
            style={[
              styles.tile,
              {
                backgroundColor: c.surface,
                borderColor: c.border,
                borderRadius: b.md,
              },
            ]}
          >
            {/* Colored top band */}
            <View
              style={[
                styles.band,
                {
                  backgroundColor: bandColor,
                  borderTopLeftRadius: b.md,
                  borderTopRightRadius: b.md,
                },
              ]}
            />

            <View style={styles.tileContent}>
              {/* Ability label */}
              <Text
                style={[
                  styles.abilityLabel,
                  { color: c.textMuted, fontFamily: theme.fonts.caption.family },
                ]}
              >
                {label}
              </Text>

              {/* Large score */}
              <Text
                style={[
                  styles.score,
                  { color: c.text, fontFamily: theme.fonts.heading.family },
                ]}
              >
                {score}
              </Text>

              {/* Modifier */}
              <Text
                style={[
                  styles.modifier,
                  { color: c.goldMid, fontFamily: theme.fonts.title.family },
                ]}
              >
                {modStr}
              </Text>

              {/* Saving throw */}
              <Text
                style={[
                  styles.saveLabel,
                  { color: c.textFaint, fontFamily: theme.fonts.caption.family },
                ]}
              >
                Save {saveTotalStr}
              </Text>
            </View>
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    padding: SPACING.md,
  },
  tile: {
    width: '30%',
    flexGrow: 1,
    borderWidth: 1,
    overflow: 'hidden',
  },
  band: {
    height: 5,
    width: '100%',
  },
  tileContent: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },
  abilityLabel: {
    fontSize: 9,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  score: {
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 30,
    marginBottom: 1,
  },
  modifier: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  saveLabel: {
    fontSize: 9,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
})
