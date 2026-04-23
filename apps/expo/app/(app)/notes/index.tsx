import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { router } from 'expo-router'
import { useCampaigns } from '@runechronicle/api'
import type { CampaignWithDM, CampaignStatus } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

const STATUS_COLOR: Record<CampaignStatus, string> = {
  active:   '#10B981',
  draft:    '#F59E0B',
  paused:   '#F59E0B',
  ended:    '#6B7280',
  archived: '#4B5563',
}

const NOTE_TYPES = [
  { key: 'dm',     label: 'DM Notes',     icon: '📋', desc: 'Private notes for the Dungeon Master' },
  { key: 'shared', label: 'Shared Notes', icon: '📖', desc: 'Visible to all party members' },
]

export default function NotesHubScreen() {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const { data: campaigns, isLoading } = useCampaigns()

  const sorted = [...(campaigns ?? [])].sort((a) => a.status === 'active' ? -1 : 1)

  return (
    <ScrollView
      style={[styles.fill, { backgroundColor: c.bg }]}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Page header ── */}
      <View style={styles.pageHeader}>
        <Text style={[styles.pageTitle, { color: c.gem, fontFamily: theme.fonts.heading.family }]}>
          Notes & Journal
        </Text>
        <Text style={[styles.pageSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
          Session logs · DM notes · Lore
        </Text>
      </View>

      {/* ── Note type quick-cards ── */}
      <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
        NOTE TYPES
      </Text>
      <View style={styles.typeGrid}>
        {NOTE_TYPES.map((type) => (
          <View
            key={type.key}
            style={[styles.typeCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}
          >
            <Text style={styles.typeIcon}>{type.icon}</Text>
            <Text style={[styles.typeLabel, { color: c.text, fontFamily: theme.fonts.body.family }]}>
              {type.label}
            </Text>
            <Text style={[styles.typeDesc, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]} numberOfLines={2}>
              {type.desc}
            </Text>
          </View>
        ))}
      </View>

      {/* ── Campaigns ── */}
      <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family, marginTop: SPACING.lg }]}>
        BY CAMPAIGN
      </Text>

      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={c.goldMid} />
        </View>
      ) : sorted.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
          <Text style={[styles.emptyIcon, { color: c.textFaint }]}>📝</Text>
          <Text style={[styles.emptyTitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            No campaigns yet
          </Text>
          <TouchableOpacity onPress={() => router.push('/(app)/campaigns/new')} activeOpacity={0.8}>
            <Text style={[styles.emptyAction, { color: c.goldMid, fontFamily: theme.fonts.caption.family }]}>
              Create a campaign →
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        sorted.map((campaign: CampaignWithDM) => {
          const statusColor = STATUS_COLOR[campaign.status] ?? c.textMuted
          return (
            <TouchableOpacity
              key={campaign.id}
              style={[styles.campCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}
              onPress={() => router.push(`/(app)/campaigns/${campaign.id}/notes`)}
              activeOpacity={0.75}
            >
              <View style={[styles.campStatusBar, { backgroundColor: statusColor }]} />
              <View style={styles.campBody}>
                <View style={styles.campTop}>
                  <Text style={[styles.campName, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                    {campaign.name}
                  </Text>
                  <View style={[styles.statusPill, { backgroundColor: statusColor + '22', borderRadius: b.full }]}>
                    <Text style={[styles.statusText, { color: statusColor, fontFamily: theme.fonts.caption.family }]}>
                      {campaign.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <View style={styles.campActions}>
                  <TouchableOpacity
                    style={[styles.campAction, { backgroundColor: c.goldMid + '18', borderColor: c.goldMid + '44', borderRadius: b.sm }]}
                    onPress={() => router.push(`/(app)/campaigns/${campaign.id}/notes`)}
                    activeOpacity={0.75}
                  >
                    <Text style={[styles.campActionText, { color: c.goldMid, fontFamily: theme.fonts.caption.family }]}>
                      📋 Notes
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.campAction, { backgroundColor: c.accent + '18', borderColor: c.accent + '44', borderRadius: b.sm }]}
                    onPress={() => router.push(`/(app)/campaigns/${campaign.id}/sessions`)}
                    activeOpacity={0.75}
                  >
                    <Text style={[styles.campActionText, { color: c.accent, fontFamily: theme.fonts.caption.family }]}>
                      📅 Sessions
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.campAction, { backgroundColor: c.gem + '18', borderColor: c.gem + '44', borderRadius: b.sm }]}
                    onPress={() => router.push(`/(app)/campaigns/${campaign.id}/world`)}
                    activeOpacity={0.75}
                  >
                    <Text style={[styles.campActionText, { color: c.gem, fontFamily: theme.fonts.caption.family }]}>
                      🌍 Lore
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          )
        })
      )}

      <View style={{ height: SPACING.xxxl }} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  fill:          { flex: 1 },
  scroll:        { paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl },
  pageHeader:    { marginBottom: SPACING.xl },
  pageTitle:     { fontSize: 26, fontWeight: '800' },
  pageSub:       { fontSize: 12, letterSpacing: 0.5, marginTop: 2 },
  sectionLabel:  { fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', marginBottom: SPACING.sm },
  loading:       { paddingVertical: SPACING.xl, alignItems: 'center' },
  // Note type cards
  typeGrid:      { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.sm },
  typeCard:      { flex: 1, borderWidth: 1, padding: SPACING.md, gap: SPACING.xs },
  typeIcon:      { fontSize: 22 },
  typeLabel:     { fontSize: 13, fontWeight: '600' },
  typeDesc:      { fontSize: 11, lineHeight: 16 },
  // Empty state
  emptyCard:     { borderWidth: 1, borderStyle: 'dashed', padding: SPACING.xl, alignItems: 'center', gap: SPACING.sm },
  emptyIcon:     { fontSize: 32 },
  emptyTitle:    { fontSize: 15 },
  emptyAction:   { fontSize: 12, letterSpacing: 0.5 },
  // Campaign cards
  campCard:      { borderWidth: 1, flexDirection: 'row', overflow: 'hidden', marginBottom: SPACING.sm },
  campStatusBar: { width: 4 },
  campBody:      { flex: 1, padding: SPACING.md, gap: SPACING.sm },
  campTop:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACING.sm },
  campName:      { fontSize: 15, fontWeight: '600', flex: 1 },
  campActions:   { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  campAction:    { borderWidth: 1, paddingHorizontal: SPACING.sm, paddingVertical: 4 },
  campActionText:{ fontSize: 11, fontWeight: '600', letterSpacing: 0.3 },
  statusPill:    { paddingHorizontal: SPACING.sm, paddingVertical: 2 },
  statusText:    { fontSize: 9, fontWeight: '700', letterSpacing: 1 },
})
