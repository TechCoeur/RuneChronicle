import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, TextInput,
} from 'react-native'
import { router } from 'expo-router'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useCampaigns, useAuth, useMyCharacters, useSessions } from '@runechronicle/api'
import type { CampaignWithDM, Session } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

type IoniconName = React.ComponentProps<typeof Ionicons>['name']

const QUICK_ACTIONS: { icon: IoniconName; label: string; color: string; onPress: () => void }[] = [
  { icon: 'person-add-outline', label: 'Add\nCharacter', color: '#7C3AED', onPress: () => router.push('/(app)/characters/new') },
  { icon: 'flash-outline',      label: 'Start\nCombat',  color: '#2563EB', onPress: () => router.push('/(app)/combat' as any) },
  { icon: 'create-outline',     label: 'Add\nNote',      color: '#059669', onPress: () => router.push('/(app)/notes' as any) },
  { icon: 'cube-outline',       label: 'Roll\nDice',     color: '#B45309', onPress: () => router.push('/(app)/tools/dice') },
]

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets()
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const { profile } = useAuth()
  const { data: campaigns } = useCampaigns()
  const { data: myCharacters } = useMyCharacters()

  const activeCampaign = (campaigns ?? []).find((cp: CampaignWithDM) => cp.status === 'active')
  const { data: activeSessions } = useSessions(activeCampaign?.id ?? '')

  const upcomingSession = (activeSessions ?? [])
    .filter((s: Session) => s.status === 'planned')
    .sort((a: Session, b: Session) => (a.scheduled_at ?? '').localeCompare(b.scheduled_at ?? ''))[0] ?? null

  const recentActivity = (activeSessions ?? [])
    .filter((s: Session) => s.updated_at)
    .sort((a: Session, b: Session) => (b.updated_at ?? '').localeCompare(a.updated_at ?? ''))
    .slice(0, 3)

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      {/* ── Screen header ── */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.sm, backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
        <Text style={[styles.screenTitle, { color: c.text, fontFamily: theme.fonts.caption.family }]}>
          DASHBOARD
        </Text>
        <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="notifications-outline" size={22} color={c.textMuted} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.fill} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* ── Active Campaign ── */}
        <Text style={[styles.sectionLabel, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
          Active Campaign
        </Text>

        {activeCampaign ? (
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => router.push(`/(app)/campaigns/${activeCampaign.id}`)}
            style={[styles.campaignCard, { borderRadius: b.lg, overflow: 'hidden' }]}
          >
            <LinearGradient
              colors={['#1a0533', '#0f1f3d', '#0a0a1a']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.campaignGradient}
            >
              {/* Decorative rune overlay */}
              <View style={styles.runeOverlay}>
                <Text style={styles.runeText}>⚔</Text>
              </View>

              <View style={styles.campaignContent}>
                <Text style={[styles.campaignName, { color: '#fff', fontFamily: theme.fonts.display.family }]} numberOfLines={2}>
                  {activeCampaign.name}
                </Text>
                {upcomingSession ? (
                  <Text style={[styles.campaignSub, { color: 'rgba(255,255,255,0.6)' }]}>
                    {upcomingSession.title
                      ? `${upcomingSession.title}`
                      : `Session #${upcomingSession.session_number ?? ''}`}
                    {upcomingSession.scheduled_at ? ` • ${new Date(upcomingSession.scheduled_at).toLocaleDateString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })}` : ''}
                  </Text>
                ) : activeCampaign.dungeon_master ? (
                  <Text style={[styles.campaignSub, { color: 'rgba(255,255,255,0.6)' }]}>
                    DM · {activeCampaign.dungeon_master.display_name ?? activeCampaign.dungeon_master.username}
                  </Text>
                ) : null}

                <TouchableOpacity
                  style={[styles.resumeBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
                  onPress={() => router.push(`/(app)/campaigns/${activeCampaign.id}`)}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.resumeBtnText, { color: '#fff', fontFamily: theme.fonts.btn.family }]}>
                    Resume Campaign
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
            <Ionicons name="add-circle-outline" size={32} color={c.textFaint} />
            <Text style={[styles.noCampaignText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              No active campaign
            </Text>
            <Text style={[styles.noCampaignSub, { color: c.primary, fontFamily: theme.fonts.caption.family }]}>
              Tap to create one →
            </Text>
          </TouchableOpacity>
        )}

        {/* ── Quick Actions ── */}
        <Text style={[styles.sectionLabel, { color: c.text, fontFamily: theme.fonts.heading.family, marginTop: SPACING.xl }]}>
          Quick Actions
        </Text>
        <View style={[styles.quickGrid, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
          {QUICK_ACTIONS.map((action) => (
            <TouchableOpacity
              key={action.label}
              style={styles.quickItem}
              onPress={action.onPress}
              activeOpacity={0.75}
            >
              <View style={[styles.quickIconWrap, { backgroundColor: action.color + '22' }]}>
                <Ionicons name={action.icon} size={24} color={action.color} />
              </View>
              <Text style={[styles.quickLabel, { color: c.text, fontFamily: theme.fonts.body.family }]}>
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Recent Activity ── */}
        <View style={styles.sectionRow}>
          <Text style={[styles.sectionLabel, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
            Recent Activity
          </Text>
          <TouchableOpacity onPress={() => activeCampaign && router.push(`/(app)/campaigns/${activeCampaign.id}`)}>
            <Text style={[styles.viewAll, { color: c.primary, fontFamily: theme.fonts.caption.family }]}>
              View All
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.activityCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
          {recentActivity.length > 0 ? (
            recentActivity.map((session, i) => (
              <View
                key={session.id}
                style={[
                  styles.activityItem,
                  i < recentActivity.length - 1 && { borderBottomWidth: 1, borderBottomColor: c.border + '55' },
                ]}
              >
                <View style={[styles.activityIcon, { backgroundColor: '#10B98122' }]}>
                  <Ionicons name="calendar-outline" size={16} color="#10B981" />
                </View>
                <Text style={[styles.activityText, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                  {session.title ?? `Session #${session.session_number ?? ''} updated`}
                </Text>
                <Text style={[styles.activityTime, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                  {timeAgo(session.updated_at!)}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyActivity}>
              <Ionicons name="time-outline" size={28} color={c.textFaint} />
              <Text style={[styles.emptyActivityText, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>
                No recent activity
              </Text>
            </View>
          )}
        </View>

        <View style={{ height: SPACING.xxxl }} />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  fill:             { flex: 1 },
  header:           { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, borderBottomWidth: 1 },
  screenTitle:      { fontSize: 11, fontWeight: '700', letterSpacing: 2.5, textTransform: 'uppercase' },
  scroll:           { paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg },
  sectionLabel:     { fontSize: 16, fontWeight: '700', marginBottom: SPACING.sm },
  sectionRow:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.xl, marginBottom: SPACING.sm },
  viewAll:          { fontSize: 13, fontWeight: '600' },
  // Campaign card
  campaignCard:     { marginBottom: SPACING.sm },
  campaignGradient: { position: 'relative', minHeight: 160, justifyContent: 'flex-end' },
  runeOverlay:      { position: 'absolute', top: 16, right: 20, opacity: 0.08 },
  runeText:         { fontSize: 80, color: '#fff' },
  campaignContent:  { padding: SPACING.lg, gap: SPACING.xs },
  campaignName:     { fontSize: 24, fontWeight: '900', letterSpacing: 0.5 },
  campaignSub:      { fontSize: 13, marginBottom: SPACING.sm },
  resumeBtn:        { alignSelf: 'stretch', paddingVertical: SPACING.sm + 2, alignItems: 'center', marginTop: SPACING.xs },
  resumeBtnText:    { fontSize: 14, fontWeight: '700', letterSpacing: 0.3 },
  noCampaignCard:   { borderWidth: 1, borderStyle: 'dashed', padding: SPACING.xl, alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  noCampaignText:   { fontSize: 15 },
  noCampaignSub:    { fontSize: 12 },
  // Quick actions
  quickGrid:        { flexDirection: 'row', borderWidth: 1, overflow: 'hidden' },
  quickItem:        { flex: 1, alignItems: 'center', paddingVertical: SPACING.lg, gap: SPACING.xs },
  quickIconWrap:    { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  quickLabel:       { fontSize: 11, fontWeight: '600', textAlign: 'center', lineHeight: 15 },
  // Activity
  activityCard:     { borderWidth: 1, overflow: 'hidden' },
  activityItem:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, gap: SPACING.sm },
  activityIcon:     { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  activityText:     { flex: 1, fontSize: 13 },
  activityTime:     { fontSize: 11 },
  emptyActivity:    { padding: SPACING.xl, alignItems: 'center', gap: SPACING.sm },
  emptyActivityText:{ fontSize: 13 },
})
