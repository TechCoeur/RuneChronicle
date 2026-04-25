import { useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCampaign, useDeleteSession, useSessions } from '@runechronicle/api'
import type { Session, SessionStatus } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { useUserRole } from '@/hooks/useUserRole'
import { SPACING } from '@/constants/designTokens'

type FilterTab = 'all' | 'upcoming' | 'completed' | 'cancelled'
type DetailTab = 'overview' | 'notes' | 'npcs' | 'events' | 'treasures' | 'map'

const STATUS_COLOR: Record<SessionStatus, string> = {
  planned: '#3B82F6',
  completed: '#10B981',
  cancelled: '#6B7280',
}

const STATUS_LABEL: Record<SessionStatus, string> = {
  planned: 'Upcoming',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'All Sessions' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

const DETAIL_TABS: { key: DetailTab; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'notes', label: 'Notes' },
  { key: 'npcs', label: 'NPCs' },
  { key: 'events', label: 'Events' },
  { key: 'treasures', label: 'Treasures' },
  { key: 'map', label: 'Map' },
]

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function relativeTime(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000)
  if (diff < 0) {
    const future = Math.abs(diff)
    if (future < 2) return 'Tomorrow'
    if (future < 7) return `In ${future} days`
    return `In ${Math.floor(future / 7)} weeks`
  }
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff < 7) return `${diff} days ago`
  if (diff < 14) return '1 week ago'
  if (diff < 30) return `${Math.floor(diff / 7)} weeks ago`
  if (diff < 60) return '1 month ago'
  return `${Math.floor(diff / 30)} months ago`
}

function sessionDate(s: Session): string | null {
  return s.played_at ?? s.scheduled_at ?? null
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({
  value, label, color, c, b, theme, wide,
}: {
  value: number; label: string; color: string
  c: ReturnType<typeof useTheme>['theme']['colors']
  b: ReturnType<typeof useTheme>['theme']['borders']
  theme: ReturnType<typeof useTheme>['theme']
  wide?: boolean
}) {
  return (
    <View style={[
      styles.statCard,
      { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg },
      wide && styles.statCardWide,
    ]}>
      <Text style={[styles.statValue, { color, fontFamily: theme.fonts.heading.family }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>{label}</Text>
    </View>
  )
}

// ─── Detail Panel ─────────────────────────────────────────────────────────────

function DetailPanel({
  session, campaignId, tab, onTabChange, isDM, c, b, theme,
}: {
  session: Session; campaignId: string; tab: DetailTab; onTabChange: (t: DetailTab) => void
  isDM: boolean
  c: ReturnType<typeof useTheme>['theme']['colors']
  b: ReturnType<typeof useTheme>['theme']['borders']
  theme: ReturnType<typeof useTheme>['theme']
}) {
  const date = sessionDate(session)

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={[styles.detailHeader, { borderColor: c.border }]}>
        <View style={styles.detailTopRow}>
          <Text style={[styles.detailSessionNum, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
            {session.session_number != null ? `Session ${session.session_number}` : 'Session'}
          </Text>
          <View style={[styles.badge, { backgroundColor: STATUS_COLOR[session.status] + '22', borderRadius: b.full }]}>
            <Text style={[styles.badgeText, { color: STATUS_COLOR[session.status], fontFamily: theme.fonts.caption.family }]}>
              {STATUS_LABEL[session.status]}
            </Text>
          </View>
        </View>
        <Text style={[styles.detailTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
          {session.title ?? 'Untitled Session'}
        </Text>
        <View style={styles.detailMeta}>
          {date && (
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={13} color={c.textMuted} />
              <Text style={[styles.metaText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>{formatDate(date)}</Text>
            </View>
          )}
          {session.xp_awarded > 0 && (
            <View style={styles.metaItem}>
              <Ionicons name="star-outline" size={13} color={c.textMuted} />
              <Text style={[styles.metaText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                {session.xp_awarded.toLocaleString()} XP
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.detailTabRow, { borderColor: c.border }]}>
        {DETAIL_TABS.map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.detailTab, tab === t.key && { borderBottomColor: c.primary }]}
            onPress={() => onTabChange(t.key)}
          >
            <Text style={[styles.detailTabText, { color: tab === t.key ? c.primary : c.textMuted, fontFamily: theme.fonts.body.family }]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Content */}
      <View style={{ padding: SPACING.md, gap: SPACING.sm }}>
        {tab === 'overview' && (
          <>
            <View style={[styles.detailSection, { borderColor: c.border, borderRadius: b.md }]}>
              <Text style={[styles.detailSectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Session Summary</Text>
              <Text style={[styles.detailBody, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                {session.summary?.trim() || 'No summary written for this session yet.'}
              </Text>
            </View>
            {session.xp_awarded > 0 && (
              <View style={[styles.detailSection, { borderColor: c.border, borderRadius: b.md }]}>
                <Text style={[styles.detailSectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>XP Awarded</Text>
                <Text style={[styles.xpBig, { color: c.primary, fontFamily: theme.fonts.heading.family }]}>
                  {session.xp_awarded.toLocaleString()} XP
                </Text>
              </View>
            )}
          </>
        )}

        {tab === 'notes' && isDM && (
          <View style={[styles.detailSection, { borderColor: '#F59E0B44', borderRadius: b.md, backgroundColor: '#F59E0B0A' }]}>
            <View style={styles.notesHeader}>
              <Text style={[styles.detailSectionTitle, { color: '#F59E0B', fontFamily: theme.fonts.heading.family }]}>DM Notes</Text>
              <View style={styles.privateBadge}>
                <Text style={styles.privateBadgeText}>Private</Text>
              </View>
            </View>
            <Text style={[styles.detailBody, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              {session.dm_notes?.trim() || 'No DM notes for this session.'}
            </Text>
          </View>
        )}
        {tab === 'notes' && !isDM && (
          <View style={[styles.detailSection, { borderColor: c.border, borderRadius: b.md }]}>
            <Text style={[styles.detailBody, { color: c.textMuted, fontFamily: theme.fonts.body.family, textAlign: 'center', paddingVertical: SPACING.md }]}>
              DM notes are private.
            </Text>
          </View>
        )}

        {(tab === 'npcs' || tab === 'events' || tab === 'treasures' || tab === 'map') && (
          <View style={[styles.detailSection, { borderColor: c.border, borderRadius: b.md }]}>
            <Text style={[styles.detailBody, { color: c.textMuted, fontFamily: theme.fonts.body.family, textAlign: 'center', paddingVertical: SPACING.xl }]}>
              {DETAIL_TABS.find(t => t.key === tab)?.label} tracking coming soon.
            </Text>
          </View>
        )}

        {isDM && (
          <TouchableOpacity
            style={[styles.editBtn, { borderColor: c.border, borderRadius: b.md }]}
            onPress={() => router.push(`/(app)/campaigns/${campaignId}/sessions/${session.id}/edit`)}
          >
            <Ionicons name="pencil-outline" size={14} color={c.text} />
            <Text style={[styles.editBtnText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Edit Session</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  )
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function SessionsListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: campaign } = useCampaign(id)
  const { data: sessions = [], isLoading } = useSessions(id)
  const deleteSession = useDeleteSession()
  const { theme } = useTheme()
  const { isDM } = useUserRole(id)
  const c = theme.colors
  const b = theme.borders
  const { width } = useWindowDimensions()
  const isDesktop = Platform.OS === 'web' && width >= 1024

  const [filterTab, setFilterTab] = useState<FilterTab>('all')
  const [detailTab, setDetailTab] = useState<DetailTab>('overview')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const sorted = useMemo(() => {
    const all = [...sessions].sort((a, b) => (b.session_number ?? 0) - (a.session_number ?? 0))
    // Players only see sessions explicitly revealed by the DM (undefined = visible by default)
    return isDM ? all : all.filter((s) => (s as Session & { is_revealed?: boolean }).is_revealed !== false)
  }, [sessions, isDM])

  const filtered = useMemo(() => {
    let list = sorted
    if (filterTab === 'upcoming') list = list.filter(s => s.status === 'planned')
    else if (filterTab === 'completed') list = list.filter(s => s.status === 'completed')
    else if (filterTab === 'cancelled') list = list.filter(s => s.status === 'cancelled')
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter(s =>
        (s.title ?? '').toLowerCase().includes(q) ||
        String(s.session_number ?? '').includes(q) ||
        (s.summary ?? '').toLowerCase().includes(q)
      )
    }
    return list
  }, [sorted, filterTab, search])

  const selectedSession = useMemo(
    () => filtered.find(s => s.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId]
  )

  const totalCount = sessions.length
  const completedCount = sessions.filter(s => s.status === 'completed').length
  const upcomingCount = sessions.filter(s => s.status === 'planned').length
  const cancelledCount = sessions.filter(s => s.status === 'cancelled').length

  function handleRowPress(session: Session) {
    if (isDesktop) {
      setSelectedId(session.id)
      setDetailTab('overview')
    } else {
      router.push(`/(app)/campaigns/${id}/sessions/${session.id}`)
    }
  }

  function handleRowMenu(session: Session) {
    const title = session.title ?? `Session ${session.session_number ?? ''}`
    const viewAction = { text: 'View', onPress: () => router.push(`/(app)/campaigns/${id}/sessions/${session.id}`) }
    const cancelAction = { text: 'Cancel', style: 'cancel' as const }

    if (!isDM) {
      Alert.alert(title, undefined, [viewAction, cancelAction])
      return
    }

    Alert.alert(title, undefined, [
      viewAction,
      { text: 'Edit', onPress: () => router.push(`/(app)/campaigns/${id}/sessions/${session.id}/edit`) },
      {
        text: 'Delete', style: 'destructive',
        onPress: () => Alert.alert(
          'Delete Session',
          `Delete "${title}"? This cannot be undone.`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete', style: 'destructive',
              onPress: async () => {
                try {
                  await deleteSession.mutateAsync({ id: session.id, campaignId: id })
                  if (selectedId === session.id) setSelectedId(null)
                } catch (err) {
                  Alert.alert('Error', (err as Error).message)
                }
              },
            },
          ]
        ),
      },
      cancelAction,
    ])
  }

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.primary} />
      </View>
    )
  }

  return (
    <View style={[styles.flex, { backgroundColor: c.bg }]}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.container, { paddingTop: isDesktop ? 20 : 12 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={[styles.headerRow, !isDesktop && styles.headerStack]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.crumb, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              Campaigns {'>'} {campaign?.name ?? 'Campaign'} {'>'} Sessions
            </Text>
            <View style={styles.titleRow}>
              <Text style={[styles.pageTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Sessions</Text>
              <Ionicons name="calendar-outline" size={28} color={c.primary} />
            </View>
            <Text style={[styles.pageSubtitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              Track and manage your campaign sessions.
            </Text>
          </View>
          <View style={[styles.headerActions, !isDesktop && styles.headerActionsStack]}>
            <View style={[styles.searchBox, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.surface }]}>
              <Ionicons name="search-outline" size={14} color={c.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search sessions..."
                placeholderTextColor={c.textFaint}
                style={[styles.searchInput, { color: c.text, fontFamily: theme.fonts.body.family }]}
              />
            </View>
            <TouchableOpacity style={[styles.iconBtn, { borderColor: c.border, borderRadius: b.md }]}>
              <Ionicons name="filter-outline" size={14} color={c.text} />
              <Text style={[styles.iconBtnText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Filter</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.iconBtn, { borderColor: c.border, borderRadius: b.md }]}>
              <Ionicons name="swap-vertical-outline" size={14} color={c.text} />
              <Text style={[styles.iconBtnText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Sort</Text>
            </TouchableOpacity>
            {isDM && (
              <TouchableOpacity
                style={[styles.addBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
                onPress={() => router.push(`/(app)/campaigns/${id}/sessions/new`)}
              >
                <Ionicons name="add" size={16} color="#fff" />
                <Text style={[styles.addBtnText, { fontFamily: theme.fonts.btn.family }]}>Add Session</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Filter tabs */}
        <View style={[styles.tabRow, { borderColor: c.border }]}>
          {FILTER_TABS.map(({ key, label }) => (
            <TouchableOpacity
              key={key}
              style={[styles.tab, filterTab === key && { borderBottomColor: c.primary }]}
              onPress={() => setFilterTab(key)}
            >
              <Text style={[styles.tabText, { color: filterTab === key ? c.primary : c.textMuted, fontFamily: theme.fonts.body.family }]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats */}
        <View style={[styles.statsRow, !isDesktop && styles.statsRowWrap]}>
          <StatCard value={totalCount} label="Total Sessions" color={c.primary} c={c} b={b} theme={theme} wide />
          <StatCard value={completedCount} label="Completed" color="#10B981" c={c} b={b} theme={theme} />
          <StatCard value={upcomingCount} label="Upcoming" color="#3B82F6" c={c} b={b} theme={theme} />
          <StatCard value={cancelledCount} label="Cancelled" color="#6B7280" c={c} b={b} theme={theme} />
        </View>

        {/* Main layout */}
        <View style={[styles.layout, !isDesktop && styles.layoutMobile]}>

          {/* Session table */}
          <View style={[styles.listCol, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>

            {/* Table header */}
            <View style={[styles.tableHeader, { borderColor: c.border }]}>
              <Text style={[styles.th, styles.colSession, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Session</Text>
              <Text style={[styles.th, styles.colDate, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Date</Text>
              {isDesktop && (
                <Text style={[styles.th, styles.colStatus, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Status</Text>
              )}
              <Text style={[styles.th, styles.colXp, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>XP</Text>
              <View style={styles.colMenu} />
            </View>

            {filtered.length === 0 ? (
              <View style={styles.emptyList}>
                <Ionicons name="book-outline" size={36} color={c.textFaint} />
                <Text style={[styles.emptyText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  {search.trim() ? 'No sessions match your search.' : 'No sessions yet. Tap Add Session to get started.'}
                </Text>
              </View>
            ) : (
              filtered.map((session, index) => {
                const date = sessionDate(session)
                const isSelected = isDesktop && session.id === selectedSession?.id
                return (
                  <TouchableOpacity
                    key={session.id}
                    style={[
                      styles.tableRow,
                      {
                        borderBottomColor: index < filtered.length - 1 ? c.border : 'transparent',
                        backgroundColor: isSelected ? c.primary + '11' : 'transparent',
                      },
                      isSelected && { borderLeftWidth: 3, borderLeftColor: c.primary },
                    ]}
                    onPress={() => handleRowPress(session)}
                    activeOpacity={0.7}
                  >
                    {/* Session col */}
                    <View style={[styles.colSession, styles.rowCell]}>
                      <View style={[styles.sessionIcon, { backgroundColor: STATUS_COLOR[session.status] + '22', borderRadius: b.md }]}>
                        <Ionicons name="calendar-outline" size={15} color={STATUS_COLOR[session.status]} />
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={[styles.sessionNum, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                          {session.session_number != null ? `Session ${session.session_number}` : 'Untitled'}
                        </Text>
                        {session.title ? (
                          <Text style={[styles.sessionSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]} numberOfLines={1}>
                            {session.title}
                          </Text>
                        ) : null}
                      </View>
                    </View>

                    {/* Date col */}
                    <View style={[styles.colDate, styles.rowCell]}>
                      {date ? (
                        <>
                          <Text style={[styles.dateMain, { color: c.text, fontFamily: theme.fonts.body.family }]}>{formatDate(date)}</Text>
                          <Text style={[styles.dateRel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>{relativeTime(date)}</Text>
                        </>
                      ) : (
                        <Text style={[styles.dateMain, { color: c.textFaint }]}>—</Text>
                      )}
                    </View>

                    {/* Status col - desktop only */}
                    {isDesktop && (
                      <View style={[styles.colStatus, styles.rowCell]}>
                        <View style={[styles.badge, { backgroundColor: STATUS_COLOR[session.status] + '22', borderRadius: b.full }]}>
                          <Text style={[styles.badgeText, { color: STATUS_COLOR[session.status], fontFamily: theme.fonts.caption.family }]}>
                            {STATUS_LABEL[session.status]}
                          </Text>
                        </View>
                      </View>
                    )}

                    {/* XP col */}
                    <View style={[styles.colXp, styles.rowCell]}>
                      <Text style={[styles.xpText, { color: session.xp_awarded > 0 ? c.text : c.textFaint, fontFamily: theme.fonts.body.family }]}>
                        {session.xp_awarded > 0 ? `${session.xp_awarded.toLocaleString()}` : '—'}
                      </Text>
                    </View>

                    {/* Menu col */}
                    <TouchableOpacity style={styles.colMenu} onPress={() => handleRowMenu(session)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                      <Ionicons name="ellipsis-vertical" size={16} color={c.textMuted} />
                    </TouchableOpacity>
                  </TouchableOpacity>
                )
              })
            )}

            <Text style={[styles.countText, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              Showing {filtered.length} of {sessions.length} sessions
            </Text>
          </View>

          {/* Detail panel — desktop only */}
          {isDesktop && selectedSession && (
            <View style={[styles.detailCol, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <DetailPanel
                session={selectedSession}
                campaignId={id}
                tab={detailTab}
                onTabChange={setDetailTab}
                isDM={isDM}
                c={c}
                b={b}
                theme={theme}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxxl, gap: SPACING.md },

  // Header
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  headerStack: { flexDirection: 'column' },
  crumb: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  pageTitle: { fontSize: 42, fontWeight: '800' },
  pageSubtitle: { fontSize: 14, lineHeight: 20, marginTop: 4 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flexWrap: 'wrap' },
  headerActionsStack: { marginTop: SPACING.sm },

  // Search / buttons
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, height: 40, paddingHorizontal: 10, minWidth: 220 },
  searchInput: { flex: 1, fontSize: 13 },
  iconBtn: { borderWidth: 1, height: 40, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconBtnText: { fontSize: 12, fontWeight: '700' },
  addBtn: { height: 40, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 6 },
  addBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  // Filter tabs
  tabRow: { borderBottomWidth: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
  tab: { paddingHorizontal: 10, paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabText: { fontSize: 13 },

  // Stats
  statsRow: { flexDirection: 'row', gap: SPACING.sm },
  statsRowWrap: { flexWrap: 'wrap' },
  statCard: { flex: 1, borderWidth: 1, padding: SPACING.md, alignItems: 'center', justifyContent: 'center', minHeight: 72 },
  statCardWide: { flex: 1.4 },
  statValue: { fontSize: 30, fontWeight: '800' },
  statLabel: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 2, textAlign: 'center' },

  // Layout
  layout: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  layoutMobile: { flexDirection: 'column' },
  listCol: { flex: 1, borderWidth: 1 },
  detailCol: { width: 360, borderWidth: 1 },

  // Table
  tableHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: 10, borderBottomWidth: 1 },
  th: { fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: '700' },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: 12, borderBottomWidth: 1 },

  // Column widths
  colSession: { flex: 2, flexDirection: 'row', alignItems: 'center', gap: 10 },
  colDate: { flex: 1 },
  colStatus: { width: 110 },
  colXp: { width: 70 },
  colMenu: { width: 32, alignItems: 'center' },
  rowCell: { paddingRight: 8 },

  // Session cell
  sessionIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  sessionNum: { fontSize: 13, fontWeight: '700' },
  sessionSub: { fontSize: 11, marginTop: 1 },

  // Date cell
  dateMain: { fontSize: 13 },
  dateRel: { fontSize: 11, marginTop: 1 },

  // Badge
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '600' },

  // XP
  xpText: { fontSize: 13 },

  // Footer
  countText: { fontSize: 11, textAlign: 'center', paddingVertical: SPACING.sm },
  emptyList: { alignItems: 'center', paddingVertical: SPACING.xxxl, gap: SPACING.sm },
  emptyText: { fontSize: 14, textAlign: 'center', maxWidth: 260 },

  // Detail panel
  detailHeader: { padding: SPACING.md, borderBottomWidth: 1, gap: 6 },
  detailTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  detailSessionNum: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8 },
  detailTitle: { fontSize: 26, fontWeight: '800', lineHeight: 30 },
  detailMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginTop: 4 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 12 },
  detailTabRow: { borderBottomWidth: 1 },
  detailTab: { paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  detailTabText: { fontSize: 12 },
  detailSection: { borderWidth: 1, padding: SPACING.md, gap: SPACING.sm },
  detailSectionTitle: { fontSize: 18, fontWeight: '700' },
  detailBody: { fontSize: 13, lineHeight: 20 },
  xpBig: { fontSize: 22, fontWeight: '800' },
  notesHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  privateBadge: { backgroundColor: '#F59E0B22', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  privateBadgeText: { color: '#F59E0B', fontSize: 10, fontWeight: '700' },
  editBtn: { borderWidth: 1, height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  editBtnText: { fontSize: 12, fontWeight: '700' },
})
