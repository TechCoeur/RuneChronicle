import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { router } from 'expo-router'
import { useCampaigns } from '@runechronicle/api'
import type { CampaignWithDM, CampaignStatus } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

const STATUS_ORDER: Record<CampaignStatus, number> = {
  active: 0, draft: 1, paused: 2, ended: 3, archived: 4,
}

const STATUS_COLOR: Record<CampaignStatus, string> = {
  active:   '#10B981',
  draft:    '#F59E0B',
  paused:   '#F59E0B',
  ended:    '#6B7280',
  archived: '#4B5563',
}

export default function CombatHubScreen() {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const { data: campaigns, isLoading } = useCampaigns()

  const sorted = [...(campaigns ?? [])].sort(
    (a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9)
  )

  const activeCampaign = sorted.find((c) => c.status === 'active')

  return (
    <ScrollView
      style={[styles.fill, { backgroundColor: c.bg }]}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Page header ── */}
      <View style={styles.pageHeader}>
        <Text style={[styles.pageTitle, { color: c.gem, fontFamily: theme.fonts.heading.family }]}>
          Combat
        </Text>
        <Text style={[styles.pageSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
          Initiative tracker · HP · Conditions
        </Text>
      </View>

      {/* ── Active campaign callout ── */}
      {activeCampaign && (
        <>
          <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
            ACTIVE CAMPAIGN
          </Text>
          <TouchableOpacity
            style={[styles.heroCard, { backgroundColor: c.surface, borderColor: c.goldMid + '55', borderRadius: b.lg }]}
            onPress={() => router.push(`/(app)/campaigns/${activeCampaign.id}/combat`)}
            activeOpacity={0.85}
          >
            <View style={[styles.heroBadge, { backgroundColor: '#10B98122', borderColor: '#10B98155' }]}>
              <View style={[styles.heroDot, { backgroundColor: '#10B981' }]} />
              <Text style={[styles.heroBadgeText, { color: '#10B981', fontFamily: theme.fonts.caption.family }]}>
                ACTIVE
              </Text>
            </View>
            <Text style={[styles.heroName, { color: c.text, fontFamily: theme.fonts.display.family }]} numberOfLines={1}>
              {activeCampaign.name}
            </Text>
            {activeCampaign.dungeon_master && (
              <Text style={[styles.heroDM, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                DM · {activeCampaign.dungeon_master.display_name ?? activeCampaign.dungeon_master.username}
              </Text>
            )}

            {/* Action row */}
            <View style={styles.heroActions}>
              <TouchableOpacity
                style={[styles.heroBtn, { backgroundColor: c.goldMid, borderRadius: b.md }]}
                onPress={() => router.push(`/(app)/campaigns/${activeCampaign.id}/combat`)}
                activeOpacity={0.85}
              >
                <Text style={[styles.heroBtnText, { color: c.bg, fontFamily: theme.fonts.btn.family }]}>
                  ⚡ View Encounters
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.heroSecBtn, { borderColor: c.goldMid + '55', borderRadius: b.md }]}
                onPress={() => router.push(`/(app)/campaigns/${activeCampaign.id}/combat/new`)}
                activeOpacity={0.85}
              >
                <Text style={[styles.heroSecBtnText, { color: c.goldMid, fontFamily: theme.fonts.btn.family }]}>
                  + New Encounter
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </>
      )}

      {/* ── All campaigns ── */}
      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={c.goldMid} />
        </View>
      ) : sorted.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
          <Text style={[styles.emptyIcon, { color: c.textFaint }]}>⚔</Text>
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
        <>
          <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family, marginTop: SPACING.lg }]}>
            ALL CAMPAIGNS
          </Text>
          {sorted.map((campaign: CampaignWithDM) => {
            const statusColor = STATUS_COLOR[campaign.status] ?? c.textMuted
            return (
              <TouchableOpacity
                key={campaign.id}
                style={[styles.campCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}
                onPress={() => router.push(`/(app)/campaigns/${campaign.id}/combat`)}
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
                  <Text style={[styles.campSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                    Tap to manage encounters →
                  </Text>
                </View>
              </TouchableOpacity>
            )
          })}
        </>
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
  // Hero card (active campaign)
  heroCard:      { borderWidth: 1, padding: SPACING.xl, marginBottom: SPACING.md, gap: SPACING.sm },
  heroBadge:     { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingHorizontal: SPACING.sm, paddingVertical: 3, borderWidth: 1, borderRadius: 999 },
  heroDot:       { width: 6, height: 6, borderRadius: 3 },
  heroBadgeText: { fontSize: 9, fontWeight: '700', letterSpacing: 1.5 },
  heroName:      { fontSize: 20, fontWeight: '800' },
  heroDM:        { fontSize: 11, letterSpacing: 0.3 },
  heroActions:   { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  heroBtn:       { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm },
  heroBtnText:   { fontSize: 13, fontWeight: '700' },
  heroSecBtn:    { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, borderWidth: 1 },
  heroSecBtnText:{ fontSize: 13, fontWeight: '600' },
  // Empty state
  emptyCard:     { borderWidth: 1, borderStyle: 'dashed', padding: SPACING.xl, alignItems: 'center', gap: SPACING.sm },
  emptyIcon:     { fontSize: 32 },
  emptyTitle:    { fontSize: 15 },
  emptyAction:   { fontSize: 12, letterSpacing: 0.5 },
  // Campaign cards
  campCard:      { borderWidth: 1, flexDirection: 'row', overflow: 'hidden', marginBottom: SPACING.sm },
  campStatusBar: { width: 4 },
  campBody:      { flex: 1, padding: SPACING.md, gap: 3 },
  campTop:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACING.sm },
  campName:      { fontSize: 15, fontWeight: '600', flex: 1 },
  campSub:       { fontSize: 11, letterSpacing: 0.3 },
  statusPill:    { paddingHorizontal: SPACING.sm, paddingVertical: 2 },
  statusText:    { fontSize: 9, fontWeight: '700', letterSpacing: 1 },
})
