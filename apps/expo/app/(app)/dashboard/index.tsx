import {
  View, Text, ScrollView, TouchableOpacity,
  FlatList, ActivityIndicator, StyleSheet,
} from 'react-native'
import { router } from 'expo-router'
import { LinearGradient } from 'expo-linear-gradient'
import { useCampaigns, useAuth, useMyCharacters, useSessions } from '@runechronicle/api'
import type { CampaignWithDM, Session } from '@runechronicle/types'
import { CAMPAIGN_STATUS_COLORS } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

export default function DashboardScreen() {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const { session, profile } = useAuth()
  const { data: campaigns, isLoading: campaignsLoading } = useCampaigns()
  const { data: myCharacters } = useMyCharacters()

  const activeCampaign = (campaigns ?? []).find((cp: CampaignWithDM) => cp.status === 'active')
  const recentCampaigns = (campaigns ?? []).slice(0, 4)

  // Upcoming session for the active campaign
  const { data: activeSessions } = useSessions(activeCampaign?.id ?? '')
  const upcomingSession = (activeSessions ?? [])
    .filter((s: Session) => s.status === 'planned')
    .sort((a: Session, b: Session) =>
      (a.scheduled_at ?? '').localeCompare(b.scheduled_at ?? '')
    )[0] ?? null

  const QUICK_ACTIONS = [
    { icon: '⚡', label: 'Start Combat',    onPress: () => router.push('/(app)/combat' as any) },
    { icon: '🎲', label: 'Roll Dice',       onPress: () => router.push('/(app)/tools/dice') },
    { icon: '🧙', label: 'New Character',   onPress: () => router.push('/(app)/characters/new') },
    { icon: '📝', label: 'Add Note',        onPress: () => router.push('/(app)/notes' as any) },
  ]

  const displayName = profile?.display_name ?? profile?.username ?? 'Adventurer'
  const charCount = (myCharacters ?? []).length
  const campCount = (campaigns ?? []).length

  return (
    <ScrollView
      style={[styles.fill, { backgroundColor: c.bg }]}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Welcome ── */}
      <View style={styles.welcomeRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.welcomeTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
            Welcome back, {displayName}!
          </Text>
          <Text style={[styles.welcomeSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
            Here's what's happening in your world.
          </Text>
        </View>
        {/* Stats pills */}
        <View style={styles.statPills}>
          <View style={[styles.pill, { backgroundColor: c.goldMid + '22', borderColor: c.goldMid + '44', borderRadius: b.full }]}>
            <Text style={[styles.pillNum, { color: c.goldMid, fontFamily: theme.fonts.heading.family }]}>{campCount}</Text>
            <Text style={[styles.pillLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Campaigns</Text>
          </View>
          <View style={[styles.pill, { backgroundColor: c.accent + '22', borderColor: c.accent + '44', borderRadius: b.full }]}>
            <Text style={[styles.pillNum, { color: c.gem, fontFamily: theme.fonts.heading.family }]}>{charCount}</Text>
            <Text style={[styles.pillLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Characters</Text>
          </View>
        </View>
      </View>

      {/* ── Active Campaign ── */}
      <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
        ACTIVE CAMPAIGN
      </Text>

      {campaignsLoading ? (
        <View style={[styles.skeletonCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
          <ActivityIndicator color={c.goldMid} />
        </View>
      ) : activeCampaign ? (
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => router.push(`/(app)/campaigns/${activeCampaign.id}`)}
        >
          <LinearGradient
            colors={[c.accent + 'cc', c.bg]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={[styles.campaignHero, { borderColor: c.goldMid + '44', borderRadius: b.lg }]}
          >
            <View style={styles.campaignHeroInner}>
              <View style={[styles.activeBadge, { backgroundColor: '#10B98122', borderColor: '#10B98155', borderRadius: b.full }]}>
                <View style={[styles.activeDot, { backgroundColor: '#10B981' }]} />
                <Text style={[styles.activeBadgeText, { color: '#10B981', fontFamily: theme.fonts.caption.family }]}>ACTIVE</Text>
              </View>
              <Text style={[styles.campaignHeroName, { color: c.text, fontFamily: theme.fonts.display.family }]} numberOfLines={2}>
                {activeCampaign.name}
              </Text>
              {activeCampaign.dungeon_master && (
                <Text style={[styles.campaignDM, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                  DM · {activeCampaign.dungeon_master.display_name ?? activeCampaign.dungeon_master.username}
                </Text>
              )}
              <TouchableOpacity
                style={[styles.resumeBtn, { backgroundColor: c.goldMid, borderRadius: b.md }]}
                onPress={() => router.push(`/(app)/campaigns/${activeCampaign.id}`)}
                activeOpacity={0.85}
              >
                <Text style={[styles.resumeBtnText, { color: c.bg, fontFamily: theme.fonts.btn.family }]}>
                  Resume Campaign →
                </Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={[styles.noCampaignCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}
          onPress={() => router.push('/(app)/campaigns/new')}
          activeOpacity={0.8}
        >
          <Text style={[styles.noCampaignIcon, { color: c.textFaint }]}>⚔</Text>
          <Text style={[styles.noCampaignTitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>No active campaigns</Text>
          <Text style={[styles.noCampaignSub, { color: c.goldMid, fontFamily: theme.fonts.caption.family }]}>Tap to create one →</Text>
        </TouchableOpacity>
      )}

      {/* ── Upcoming Session ── */}
      {upcomingSession && (
        <>
          <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
            NEXT SESSION
          </Text>
          <TouchableOpacity
            style={[styles.sessionCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}
            onPress={() => activeCampaign && router.push(`/(app)/campaigns/${activeCampaign.id}/sessions/${upcomingSession.id}`)}
            activeOpacity={0.8}
          >
            <View style={[styles.sessionIconWrap, { backgroundColor: c.accent + '18' }]}>
              <Text style={styles.sessionIcon}>📅</Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[styles.sessionTitle, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                {upcomingSession.title ?? `Session #${upcomingSession.session_number ?? ''}`}
              </Text>
              {upcomingSession.scheduled_at ? (
                <Text style={[styles.sessionDate, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                  {new Date(upcomingSession.scheduled_at).toLocaleDateString(undefined, {
                    weekday: 'short', month: 'short', day: 'numeric',
                  })}
                </Text>
              ) : (
                <Text style={[styles.sessionDate, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                  Date TBD
                </Text>
              )}
            </View>
            <View style={[styles.sessionBadge, { backgroundColor: '#F59E0B22', borderColor: '#F59E0B55', borderRadius: b.full }]}>
              <Text style={[styles.sessionBadgeText, { color: '#F59E0B', fontFamily: theme.fonts.caption.family }]}>
                PLANNED
              </Text>
            </View>
          </TouchableOpacity>
        </>
      )}

      {/* ── Quick Actions ── */}
      <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
        QUICK ACTIONS
      </Text>
      <View style={styles.quickGrid}>
        {QUICK_ACTIONS.map((action) => (
          <TouchableOpacity
            key={action.label}
            style={[styles.quickCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}
            onPress={action.onPress}
            activeOpacity={0.75}
          >
            <Text style={styles.quickIcon}>{action.icon}</Text>
            <Text style={[styles.quickLabel, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={2}>
              {action.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Your Campaigns ── */}
      {recentCampaigns.length > 0 && (
        <>
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              YOUR CAMPAIGNS
            </Text>
            <TouchableOpacity onPress={() => router.push('/(app)/campaigns')}>
              <Text style={[styles.viewAll, { color: c.goldMid, fontFamily: theme.fonts.caption.family }]}>View All →</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={recentCampaigns}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hList}
            ItemSeparatorComponent={() => <View style={{ width: SPACING.sm }} />}
            renderItem={({ item }: { item: CampaignWithDM }) => {
              const statusColor = CAMPAIGN_STATUS_COLORS[item.status] ?? c.textMuted
              return (
                <TouchableOpacity
                  style={[styles.campCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}
                  onPress={() => router.push(`/(app)/campaigns/${item.id}`)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.campStatusBar, { backgroundColor: statusColor }]} />
                  <View style={styles.campCardBody}>
                    <Text style={[styles.campCardName, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <View style={[styles.campStatusPill, { backgroundColor: statusColor + '22', borderRadius: b.full }]}>
                      <Text style={[styles.campStatusText, { color: statusColor, fontFamily: theme.fonts.caption.family }]}>
                        {item.status.toUpperCase()}
                      </Text>
                    </View>
                    {item.dungeon_master && (
                      <Text style={[styles.campDM, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]} numberOfLines={1}>
                        {item.dungeon_master.display_name ?? item.dungeon_master.username}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              )
            }}
          />
        </>
      )}

      <View style={{ height: SPACING.xxxl }} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  fill:             { flex: 1 },
  scroll:           { paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl },
  // Welcome
  welcomeRow:       { flexDirection: 'row', alignItems: 'flex-start', marginBottom: SPACING.xl, gap: SPACING.md },
  welcomeTitle:     { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  welcomeSub:       { fontSize: 12, letterSpacing: 0.5 },
  statPills:        { flexDirection: 'row', gap: SPACING.sm },
  pill:             { alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderWidth: 1 },
  pillNum:          { fontSize: 18, fontWeight: '800' },
  pillLabel:        { fontSize: 9, letterSpacing: 1, textTransform: 'uppercase', marginTop: 1 },
  // Section labels
  sectionLabel:     { fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', marginBottom: SPACING.sm },
  sectionRow:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.lg, marginBottom: SPACING.sm },
  viewAll:          { fontSize: 11, letterSpacing: 0.5 },
  // Active campaign hero
  campaignHero:     { borderWidth: 1, marginBottom: SPACING.lg, overflow: 'hidden' },
  campaignHeroInner:{ padding: SPACING.xl, gap: SPACING.sm },
  activeBadge:      { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingHorizontal: SPACING.sm, paddingVertical: 3, borderWidth: 1, marginBottom: SPACING.xs },
  activeDot:        { width: 6, height: 6, borderRadius: 3 },
  activeBadgeText:  { fontSize: 9, fontWeight: '700', letterSpacing: 1.5 },
  campaignHeroName: { fontSize: 26, fontWeight: '900', letterSpacing: 1 },
  campaignDM:       { fontSize: 11, letterSpacing: 0.5, marginTop: -2 },
  resumeBtn:        { alignSelf: 'flex-start', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, marginTop: SPACING.sm },
  resumeBtnText:    { fontSize: 14, fontWeight: '700', letterSpacing: 0.5 },
  skeletonCard:     { height: 160, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg, borderRadius: 12 },
  noCampaignCard:   { borderWidth: 1, borderStyle: 'dashed', padding: SPACING.xl, alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.lg },
  noCampaignIcon:   { fontSize: 32 },
  noCampaignTitle:  { fontSize: 15 },
  noCampaignSub:    { fontSize: 12, letterSpacing: 0.5 },
  // Upcoming session
  sessionCard:      { flexDirection: 'row', alignItems: 'center', borderWidth: 1, padding: SPACING.md, gap: SPACING.md, marginBottom: SPACING.lg },
  sessionIconWrap:  { width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  sessionIcon:      { fontSize: 20 },
  sessionTitle:     { fontSize: 14, fontWeight: '600' },
  sessionDate:      { fontSize: 11, letterSpacing: 0.3 },
  sessionBadge:     { borderWidth: 1, paddingHorizontal: SPACING.sm, paddingVertical: 3 },
  sessionBadgeText: { fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  // Quick actions
  quickGrid:        { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.lg },
  quickCard:        { width: '47%', borderWidth: 1, padding: SPACING.lg, gap: SPACING.sm, alignItems: 'flex-start' },
  quickIcon:        { fontSize: 26 },
  quickLabel:       { fontSize: 13, fontWeight: '600', lineHeight: 18 },
  // Campaign cards
  hList:            { paddingBottom: SPACING.sm },
  campCard:         { width: 160, borderWidth: 1, overflow: 'hidden' },
  campStatusBar:    { height: 4, width: '100%' },
  campCardBody:     { padding: SPACING.md, gap: SPACING.xs },
  campCardName:     { fontSize: 13, fontWeight: '700', lineHeight: 18 },
  campStatusPill:   { alignSelf: 'flex-start', paddingHorizontal: SPACING.sm, paddingVertical: 2 },
  campStatusText:   { fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  campDM:           { fontSize: 10, letterSpacing: 0.3, marginTop: 2 },
})
