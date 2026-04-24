import { TouchableOpacity, View, Text, StyleSheet, Image } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { CampaignWithDM } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

interface Props {
  campaign: CampaignWithDM
  onPress: () => void
  nextSessionLabel?: string
  memberCount?: string
}

const STATUS_DOT: Record<string, string> = {
  active:   '#22c55e',
  paused:   '#F59E0B',
  draft:    '#6b7280',
  ended:    '#ef4444',
  archived: '#4b5563',
}

const BANNER_BG: Record<string, string> = {
  active:   '#14213d',
  paused:   '#1c1a10',
  draft:    '#10101e',
  ended:    '#1a1010',
  archived: '#111111',
}

const CAMPAIGN_ICONS: Record<string, React.ComponentProps<typeof Ionicons>['name']> = {
  active:   'book',
  paused:   'pause-circle',
  draft:    'document-text',
  ended:    'archive',
  archived: 'archive',
}

export function CampaignCard({ campaign, onPress, nextSessionLabel, memberCount }: Props) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const dmName = campaign.dungeon_master?.display_name ?? campaign.dungeon_master?.username ?? 'Unknown DM'
  const dotColor = STATUS_DOT[campaign.status] ?? '#6b7280'
  const bannerBg = BANNER_BG[campaign.status] ?? '#10101e'
  const icon = CAMPAIGN_ICONS[campaign.status] ?? 'book'
  const updatedDate = new Date(campaign.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}
      onPress={onPress}
      activeOpacity={0.82}
    >
      {/* Left image/gradient area */}
      {campaign.image_url ? (
        <Image source={{ uri: campaign.image_url }} style={[styles.imagePlaceholder, { borderRadius: b.md }]} />
      ) : (
        <View style={[styles.imagePlaceholder, { backgroundColor: bannerBg, borderRadius: b.md }]}>
          <Ionicons name={icon} size={24} color={dotColor + 'aa'} />
        </View>
      )}

      {/* Right content */}
      <View style={styles.content}>
        <Text style={[styles.name, { color: c.text, fontFamily: theme.fonts.heading.family }]} numberOfLines={1}>
          {campaign.name}
        </Text>
        <Text style={[styles.dm, { color: c.textMuted }]}>DM: {dmName}</Text>
        {nextSessionLabel ? (
          <Text style={[styles.sessionInfo, { color: c.textMuted }]} numberOfLines={1}>
            {nextSessionLabel}
          </Text>
        ) : (
          <Text style={[styles.sessionInfo, { color: c.textFaint }]}>
            Updated {updatedDate}
          </Text>
        )}
        {memberCount ? (
          <Text style={[styles.memberCount, { color: c.textFaint }]}>{memberCount}</Text>
        ) : null}
      </View>

      {/* Status dot */}
      <View style={[styles.statusDot, { backgroundColor: dotColor }]} />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card:             { flexDirection: 'row', alignItems: 'center', borderWidth: 1, padding: SPACING.md, marginBottom: SPACING.sm, gap: SPACING.md },
  imagePlaceholder: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  content:          { flex: 1, gap: 2 },
  name:             { fontSize: 16, fontWeight: '700' },
  dm:               { fontSize: 13 },
  sessionInfo:      { fontSize: 12 },
  memberCount:      { fontSize: 12 },
  statusDot:        { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
})
