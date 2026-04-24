import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native'
import type { Character } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

interface Props {
  character: Character
  onPress: () => void
}

export function CharacterCard({ character, onPress }: Props) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const hpPct = character.hp_max > 0 ? Math.min(character.hp_current / character.hp_max, 1) : 0
  const subtitle = [
    character.class && character.race
      ? `${character.class} (${character.race})`
      : character.class ?? character.race,
    character.level ? `Level ${character.level}` : null,
  ].filter(Boolean).join(' • ')

  const initials = character.name.slice(0, 2).toUpperCase()

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}
      onPress={onPress}
      activeOpacity={0.82}
    >
      {/* Avatar */}
      {character.image_url ? (
        <Image source={{ uri: character.image_url }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatarPlaceholder, { backgroundColor: c.primary + '33' }]}>
          <Text style={[styles.avatarInitials, { color: c.primary, fontFamily: theme.fonts.heading.family }]}>
            {initials}
          </Text>
        </View>
      )}

      {/* Info */}
      <View style={styles.info}>
        <View style={styles.topRow}>
          <Text style={[styles.name, { color: c.text, fontFamily: theme.fonts.title.family }]} numberOfLines={1}>
            {character.name}
          </Text>
          <Text style={[styles.hp, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
            HP{' '}
            <Text style={{ color: '#22c55e' }}>{character.hp_current}</Text>
            <Text style={{ color: c.textMuted }}> / {character.hp_max}</Text>
          </Text>
        </View>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
        {/* HP bar */}
        <View style={[styles.hpBarBg, { backgroundColor: c.border }]}>
          <View style={[styles.hpBarFill, { width: `${hpPct * 100}%` as any, backgroundColor: '#22c55e' }]} />
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card:             { flexDirection: 'row', alignItems: 'center', borderWidth: 1, padding: SPACING.md, marginBottom: SPACING.sm, gap: SPACING.md },
  avatar:           { width: 52, height: 52, borderRadius: 26, flexShrink: 0 },
  avatarPlaceholder:{ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarInitials:   { fontSize: 18, fontWeight: '700' },
  info:             { flex: 1, gap: 3 },
  topRow:           { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name:             { fontSize: 16, fontWeight: '700', flex: 1, marginRight: SPACING.sm },
  hp:               { fontSize: 13, fontWeight: '600', flexShrink: 0 },
  subtitle:         { fontSize: 12 },
  hpBarBg:          { height: 4, borderRadius: 2, marginTop: 4, overflow: 'hidden' },
  hpBarFill:        { height: '100%', borderRadius: 2 },
})
