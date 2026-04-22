import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import type { CharacterWithPlayer } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { HPTracker } from './HPTracker'
import { SPACING } from '@/constants/designTokens'

interface Props {
  character: CharacterWithPlayer
  onPress: () => void
}

export function CharacterCard({ character, onPress }: Props) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const isPC = character.type === 'pc'
  const typeBadgeColor = isPC ? '#3B82F6' : '#F97316'
  const typeLabel = isPC ? 'PC' : 'NPC'
  const raceLine = [character.race, character.class].filter(Boolean).join(' · ')

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}
      onPress={onPress}
      activeOpacity={0.82}
    >
      <View style={styles.top}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, { color: c.text, fontFamily: theme.fonts.title.family }]} numberOfLines={1}>
            {character.name}
          </Text>
          <View style={[styles.typeBadge, { backgroundColor: typeBadgeColor + '22', borderColor: typeBadgeColor + '66' }]}>
            <Text style={[styles.typeBadgeText, { color: typeBadgeColor }]}>{typeLabel}</Text>
          </View>
        </View>
        {raceLine ? (
          <Text style={[styles.raceLine, { color: c.textMuted }]}>{raceLine}</Text>
        ) : null}

        <View style={styles.levelBadge}>
          <View style={[styles.levelPill, { backgroundColor: c.goldMid + '22', borderColor: c.goldMid + '66' }]}>
            <Text style={[styles.levelText, { color: c.goldMid }]}>Lv {character.level}</Text>
          </View>
        </View>
      </View>

      <HPTracker
        current={character.hp_current}
        max={character.hp_max}
        onHpChange={() => {}}
        size="sm"
      />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card:        { borderWidth: 1, padding: SPACING.lg, marginBottom: SPACING.sm },
  top:         { marginBottom: SPACING.sm },
  nameRow:     { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: 2 },
  name:        { fontSize: 15, fontWeight: '700', flex: 1 },
  typeBadge:   { borderWidth: 1, borderRadius: 20, paddingHorizontal: 6, paddingVertical: 2 },
  typeBadgeText: { fontSize: 10, fontWeight: '700' },
  raceLine:    { fontSize: 12, marginBottom: SPACING.sm },
  levelBadge:  { position: 'absolute', top: 0, right: 0 },
  levelPill:   { borderWidth: 1, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  levelText:   { fontSize: 11, fontWeight: '700' },
})
