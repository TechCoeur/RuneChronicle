import { TouchableOpacity, View, Text, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import type { CampaignWithDM } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

interface Props {
  campaign: CampaignWithDM
  onPress: () => void
}

const STATUS_COLORS: Record<string, [string, string]> = {
  active:   ['#1a3a1a', '#0f2a0f'],
  paused:   ['#2a2a0f', '#1a1a07'],
  draft:    ['#1a1a2a', '#0f0f1a'],
  ended:    ['#2a1a1a', '#1a0f0f'],
  archived: ['#1a1a1a', '#0f0f0f'],
}

const STATUS_LABEL: Record<string, string> = {
  active:   'Active',
  paused:   'Paused',
  draft:    'Draft',
  ended:    'Ended',
  archived: 'Archived',
}

const STATUS_DOT: Record<string, string> = {
  active:   '#22c55e',
  paused:   '#e8a83a',
  draft:    '#6b7280',
  ended:    '#ef4444',
  archived: '#4b5563',
}

export function CampaignCard({ campaign, onPress }: Props) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const dmName = campaign.dungeon_master?.display_name ?? campaign.dungeon_master?.username ?? 'Unknown DM'
  const updatedDate = new Date(campaign.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  const bannerColors = STATUS_COLORS[campaign.status] ?? STATUS_COLORS.draft
  const dotColor = STATUS_DOT[campaign.status] ?? '#6b7280'
  const statusLabel = STATUS_LABEL[campaign.status] ?? campaign.status

  return (
    <TouchableOpacity
      style={[styles.card, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}
      onPress={onPress}
      activeOpacity={0.82}
    >
      {/* Banner */}
      <LinearGradient
        colors={bannerColors}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={[styles.banner, { borderTopLeftRadius: b.lg, borderTopRightRadius: b.lg }]}
      >
        <Text style={[styles.bannerTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]} numberOfLines={1}>
          {campaign.name}
        </Text>
        <View style={[styles.statusPill, { borderColor: dotColor + '44', backgroundColor: dotColor + '22' }]}>
          <View style={[styles.statusDot, { backgroundColor: dotColor }]} />
          <Text style={[styles.statusText, { color: dotColor, fontFamily: theme.fonts.caption.family }]}>
            {statusLabel}
          </Text>
        </View>
      </LinearGradient>

      {/* Body */}
      <View style={styles.body}>
        {campaign.description ? (
          <Text style={[styles.description, { color: c.textMuted, fontFamily: theme.fonts.body.family }]} numberOfLines={2}>
            {campaign.description}
          </Text>
        ) : null}

        {/* Footer row */}
        <View style={styles.footer}>
          <View style={styles.footerLeft}>
            <Text style={[styles.metaLabel, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>DM</Text>
            <Text style={[styles.metaValue, { color: c.textMuted }]} numberOfLines={1}>{dmName}</Text>
          </View>
          <View style={[styles.dividerV, { backgroundColor: c.border }]} />
          <View style={styles.footerRight}>
            <Text style={[styles.metaLabel, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>Updated</Text>
            <Text style={[styles.metaValue, { color: c.textMuted }]}>{updatedDate}</Text>
          </View>
          <View style={[styles.arrow, { borderColor: c.border }]}>
            <Text style={{ color: c.goldMid, fontSize: 12 }}>›</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card:        { borderWidth: 1, overflow: 'hidden', marginBottom: SPACING.sm },
  banner:      { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bannerTitle: { fontSize: 16, fontWeight: '700', flex: 1, marginRight: SPACING.sm },
  statusPill:  { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  statusDot:   { width: 6, height: 6, borderRadius: 3 },
  statusText:  { fontSize: 9, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
  body:        { paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm, paddingBottom: SPACING.md, gap: SPACING.sm },
  description: { fontSize: 13, lineHeight: 19 },
  footer:      { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  footerLeft:  { flex: 1 },
  footerRight: { flex: 1 },
  dividerV:    { width: 1, height: 28 },
  metaLabel:   { fontSize: 8, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 1 },
  metaValue:   { fontSize: 12, fontWeight: '500' },
  arrow:       { width: 24, height: 24, borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
})
