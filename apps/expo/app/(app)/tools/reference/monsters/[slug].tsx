import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useMonster } from '@runechronicle/api'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

function modifier(score: number): string {
  const mod = Math.floor((score - 10) / 2)
  return mod >= 0 ? `+${mod}` : `${mod}`
}

function speedString(speed: Record<string, number> | undefined): string {
  if (!speed) return '--'
  return Object.entries(speed)
    .map(([type, val]) => (type === 'walk' ? `${val} ft.` : `${type} ${val} ft.`))
    .join(', ')
}

function StatBox({ label, score }: { label: string; score: number }) {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  return (
    <View style={[styles.statBox, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}>
      <Text style={[styles.statLabel, { color: c.textMuted }]}>{label}</Text>
      <Text style={[styles.statScore, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{score}</Text>
      <Text style={[styles.statMod, { color: c.goldMid }]}>{modifier(score)}</Text>
    </View>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const { theme } = useTheme()
  const c = theme.colors
  return (
    <View style={[styles.infoRow, { borderBottomColor: `${c.border}66` }]}>
      <Text style={[styles.infoLabel, { color: c.textMuted }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: c.text, fontFamily: theme.fonts.body.family }]}>{value}</Text>
    </View>
  )
}

export default function MonsterDetailScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { data: monster, isLoading } = useMonster(slug)

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.goldMid} />
      </View>
    )
  }

  if (!monster) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <Text style={[styles.emptyText, { color: c.textMuted }]}>Monster not found.</Text>
        <TouchableOpacity onPress={() => router.back()}><Text style={[styles.backText, { color: c.goldMid }]}>Back</Text></TouchableOpacity>
      </View>
    )
  }

  const typeLabel = [monster.size, monster.type, monster.subtype ? `(${monster.subtype})` : '']
    .filter(Boolean)
    .join(' ')

  return (
    <ScrollView
      style={[styles.fill, { backgroundColor: c.bg }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Text style={[styles.backText, { color: c.goldMid }]}>Back</Text>
      </TouchableOpacity>

      <Text style={[styles.title, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{monster.name}</Text>
      <Text style={[styles.subtitle, { color: c.textMuted }]}>{typeLabel}</Text>
      <Text style={[styles.subtitle, { color: c.textFaint }]}>{monster.alignment}</Text>

      <View style={[styles.challengeBadge, { backgroundColor: `${c.goldMid}20`, borderColor: `${c.goldMid}55`, borderRadius: b.full }]}>
        <Text style={[styles.challengeText, { color: c.goldMid }]}>CR {monster.challenge_rating}</Text>
      </View>

      <View style={[styles.infoCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
        <InfoRow label="Armor Class" value={`${monster.armor_class}${monster.armor_desc ? ` (${monster.armor_desc})` : ''}`} />
        <InfoRow label="Hit Points" value={`${monster.hit_points} (${monster.hit_dice})`} />
        <InfoRow label="Speed" value={speedString(monster.speed)} />
      </View>

      <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Ability Scores</Text>
      <View style={styles.statRow}>
        <StatBox label="STR" score={monster.strength} />
        <StatBox label="DEX" score={monster.dexterity} />
        <StatBox label="CON" score={monster.constitution} />
        <StatBox label="INT" score={monster.intelligence} />
        <StatBox label="WIS" score={monster.wisdom} />
        <StatBox label="CHA" score={monster.charisma} />
      </View>

      {!!monster.actions?.length && (
        <View style={styles.actionsSection}>
          <Text style={[styles.sectionLabel, { color: c.goldMid, fontFamily: theme.fonts.caption.family }]}>Actions</Text>
          <View style={styles.actionsList}>
            {monster.actions.map((action: { name: string; desc: string }, idx: number) => (
              <View key={idx} style={[styles.actionCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}>
                <Text style={[styles.actionName, { color: c.text, fontFamily: theme.fonts.body.family }]}>{action.name}</Text>
                <Text style={[styles.actionDesc, { color: c.textMuted }]}>{action.desc}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {!!monster.document__title && (
        <Text style={[styles.source, { color: c.textFaint }]}>Source: {monster.document__title}</Text>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrollContent: { padding: SPACING.xl, paddingBottom: SPACING.xxxl },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl, gap: SPACING.sm },
  emptyText: { fontSize: 14 },
  backButton: { marginBottom: SPACING.lg },
  backText: { fontSize: 12, fontWeight: '600', letterSpacing: 0.4 },
  title: { fontSize: 30, fontWeight: '800', marginBottom: SPACING.xs },
  subtitle: { fontSize: 13, marginBottom: 2, textTransform: 'capitalize' },
  challengeBadge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  challengeText: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6 },
  infoCard: { borderWidth: 1, padding: SPACING.md, marginBottom: SPACING.lg },
  infoRow: { flexDirection: 'row', paddingVertical: SPACING.sm, borderBottomWidth: 1 },
  infoLabel: { width: 108, fontSize: 12, fontWeight: '600' },
  infoValue: { flex: 1, fontSize: 13 },
  sectionLabel: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    marginBottom: SPACING.sm,
    fontWeight: '600',
  },
  statRow: { flexDirection: 'row', gap: 6, marginBottom: SPACING.lg },
  statBox: { flex: 1, alignItems: 'center', borderWidth: 1, paddingVertical: SPACING.sm },
  statLabel: { fontSize: 10, fontWeight: '700' },
  statScore: { fontSize: 18, fontWeight: '800', lineHeight: 24 },
  statMod: { fontSize: 11, fontWeight: '700' },
  actionsSection: { marginBottom: SPACING.lg },
  actionsList: { gap: SPACING.sm },
  actionCard: { borderWidth: 1, padding: SPACING.md },
  actionName: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
  actionDesc: { fontSize: 13, lineHeight: 20 },
  source: { fontSize: 11 },
})
