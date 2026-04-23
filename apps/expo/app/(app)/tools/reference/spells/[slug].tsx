import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useSpell } from '@runechronicle/api'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

function InfoCell({ label, value }: { label: string; value: string }) {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders

  return (
    <View style={[styles.infoCell, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}>
      <Text style={[styles.infoLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: c.text, fontFamily: theme.fonts.body.family }]}>{value || '--'}</Text>
    </View>
  )
}

function Badge({ label, color }: { label: string; color: string }) {
  const { theme } = useTheme()
  const b = theme.borders
  return (
    <View style={[styles.badge, { backgroundColor: `${color}20`, borderColor: `${color}55`, borderRadius: b.full }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  )
}

export default function SpellDetailScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { data: spell, isLoading } = useSpell(slug)

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.goldMid} />
      </View>
    )
  }

  if (!spell) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <Text style={[styles.emptyText, { color: c.textMuted }]}>Spell not found.</Text>
        <TouchableOpacity onPress={() => router.back()}><Text style={[styles.backText, { color: c.goldMid }]}>Back</Text></TouchableOpacity>
      </View>
    )
  }

  const levelLabel = spell.level === '0' ? 'Cantrip' : `${spell.level}${ordinal(spell.level)} Level`

  return (
    <ScrollView
      style={[styles.fill, { backgroundColor: c.bg }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Text style={[styles.backText, { color: c.goldMid }]}>Back</Text>
      </TouchableOpacity>

      <Text style={[styles.title, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{spell.name}</Text>

      <View style={styles.badges}>
        <Badge label={levelLabel} color={c.goldMid} />
        <Badge label={spell.school} color={c.accent} />
        {spell.concentration === 'yes' && <Badge label="Concentration" color={c.gem} />}
        {spell.ritual === 'yes' && <Badge label="Ritual" color="#10B981" />}
      </View>

      <View style={styles.infoGrid}>
        <View style={styles.infoRow}>
          <InfoCell label="Casting Time" value={spell.casting_time} />
          <InfoCell label="Range" value={spell.range} />
        </View>
        <View style={styles.infoRow}>
          <InfoCell label="Duration" value={spell.duration} />
          <InfoCell label="Components" value={spell.components} />
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: c.border }]} />
      <Text style={[styles.description, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>{spell.desc}</Text>

      {!!spell.higher_level && (
        <View style={[styles.higherCard, { backgroundColor: `${c.goldMid}12`, borderColor: `${c.goldMid}44`, borderRadius: b.md }]}>
          <Text style={[styles.higherLabel, { color: c.goldMid, fontFamily: theme.fonts.caption.family }]}>At Higher Levels</Text>
          <Text style={[styles.higherText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>{spell.higher_level}</Text>
        </View>
      )}

      {!!spell.document__title && (
        <Text style={[styles.source, { color: c.textFaint }]}>Source: {spell.document__title}</Text>
      )}
    </ScrollView>
  )
}

function ordinal(n: string): string {
  const num = parseInt(n, 10)
  if (num === 1) return 'st'
  if (num === 2) return 'nd'
  if (num === 3) return 'rd'
  return 'th'
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrollContent: { padding: SPACING.xl, paddingBottom: SPACING.xxxl },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl, gap: SPACING.sm },
  emptyText: { fontSize: 14 },
  backButton: { marginBottom: SPACING.lg },
  backText: { fontSize: 12, fontWeight: '600', letterSpacing: 0.4 },
  title: { fontSize: 30, fontWeight: '800', marginBottom: SPACING.md },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.lg },
  badge: { paddingHorizontal: SPACING.md, paddingVertical: 5, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  infoGrid: { gap: SPACING.sm, marginBottom: SPACING.lg },
  infoRow: { flexDirection: 'row', gap: SPACING.sm },
  infoCell: { flex: 1, borderWidth: 1, padding: SPACING.md },
  infoLabel: { fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.4, marginBottom: 4 },
  infoValue: { fontSize: 13, fontWeight: '600' },
  divider: { height: 1, marginBottom: SPACING.lg },
  description: { fontSize: 14, lineHeight: 22, marginBottom: SPACING.lg },
  higherCard: { borderWidth: 1, padding: SPACING.md, marginBottom: SPACING.lg },
  higherLabel: { fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.4, marginBottom: SPACING.xs },
  higherText: { fontSize: 13, lineHeight: 21 },
  source: { fontSize: 11 },
})
