import { useMemo, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  Image,
} from 'react-native'
import { router } from 'expo-router'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  useCampaigns,
  useAuth,
  useMyCharacters,
  useSessions,
  useNotes,
  useEncounters,
  useCombatants,
} from '@runechronicle/api'
import type { CampaignWithDM, Session, Combatant } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

type IoniconName = React.ComponentProps<typeof Ionicons>['name']

const QUICK_ACTIONS: { icon: IoniconName; label: string; onPress: () => void }[] = [
  { icon: 'person-add-outline', label: 'Create Character', onPress: () => router.push('/(app)/characters/new') },
  { icon: 'flash-outline', label: 'Start Combat', onPress: () => router.push('/(app)/combat' as any) },
  { icon: 'create-outline', label: 'Add Note', onPress: () => router.push('/(app)/notes' as any) },
  { icon: 'cube-outline', label: 'Roll Dice', onPress: () => router.push('/(app)/tools/dice') },
]

const DICE_OPTIONS = ['d20', 'd12', 'd10', 'd8', 'd6', 'd4'] as const

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function getDieMax(die: (typeof DICE_OPTIONS)[number]) {
  return parseInt(die.replace('d', ''), 10)
}

function hpPercent(combatant: Combatant): number {
  if (combatant.hp_max <= 0) return 0
  return Math.max(0, Math.min(1, combatant.hp_current / combatant.hp_max))
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const { theme, isDarkMode } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const isDesktop = width >= 1180

  const { profile } = useAuth()
  const { data: campaigns } = useCampaigns()
  const { data: myCharacters } = useMyCharacters()

  const activeCampaign = (campaigns ?? []).find((cp: CampaignWithDM) => cp.status === 'active')
  const { data: campaignSessions } = useSessions(activeCampaign?.id ?? '')
  const { data: campaignNotes } = useNotes(activeCampaign?.id ?? '')
  const { data: encounters } = useEncounters(activeCampaign?.id ?? '')

  const activeEncounter = useMemo(
    () =>
      (encounters ?? []).find((enc) => enc.status === 'active')
      ?? (encounters ?? []).find((enc) => enc.status === 'planned')
      ?? null,
    [encounters]
  )

  const { data: combatants } = useCombatants(activeEncounter?.id ?? '')

  const upcomingSession = useMemo(
    () =>
      (campaignSessions ?? [])
        .filter((s: Session) => s.status === 'planned')
        .sort((a: Session, b: Session) => (a.scheduled_at ?? '').localeCompare(b.scheduled_at ?? ''))[0] ?? null,
    [campaignSessions]
  )

  const recentActivity = useMemo(
    () =>
      (campaignSessions ?? [])
        .filter((s: Session) => s.updated_at)
        .sort((a: Session, b: Session) => (b.updated_at ?? '').localeCompare(a.updated_at ?? ''))
        .slice(0, 4),
    [campaignSessions]
  )

  const sortedCombatants = useMemo(
    () => [...(combatants ?? [])].sort((a, b) => a.sort_order - b.sort_order || b.initiative - a.initiative),
    [combatants]
  )

  const campaignCards = useMemo(
    () => (campaigns ?? []).slice(0, 3),
    [campaigns]
  )

  const [search, setSearch] = useState('')
  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (q.length < 2) return [] as { id: string; title: string; type: string; subtitle: string; route: string }[]
    const results: { id: string; title: string; type: string; subtitle: string; route: string }[] = []
    for (const campaign of campaigns ?? []) if (campaign.name.toLowerCase().includes(q)) results.push({ id: campaign.id, title: campaign.name, type: 'Campaign', subtitle: campaign.status, route: `/(app)/campaigns/${campaign.id}` })
    for (const character of myCharacters ?? []) if (character.name.toLowerCase().includes(q)) results.push({ id: character.id, title: character.name, type: 'Character', subtitle: character.type.toUpperCase(), route: character.campaign_id ? `/(app)/campaigns/${character.campaign_id}/characters/${character.id}` : '/(app)/characters' })
    for (const session of campaignSessions ?? []) if ((session.title ?? '').toLowerCase().includes(q)) results.push({ id: session.id, title: session.title ?? 'Untitled session', type: 'Session', subtitle: activeCampaign?.name ?? 'Campaign', route: activeCampaign ? `/(app)/campaigns/${activeCampaign.id}/sessions/${session.id}` : '/(app)/sessions' })
    for (const note of campaignNotes ?? []) if (note.title.toLowerCase().includes(q) || (note.content ?? '').toLowerCase().includes(q)) results.push({ id: note.id, title: note.title, type: 'Note', subtitle: activeCampaign?.name ?? 'Campaign', route: activeCampaign ? `/(app)/campaigns/${activeCampaign.id}/notes/${note.id}` : '/(app)/notes' })
    return results.slice(0, 8)
  }, [search, campaigns, myCharacters, campaignSessions, campaignNotes, activeCampaign])

  const [selectedDie, setSelectedDie] = useState<(typeof DICE_OPTIONS)[number]>('d20')
  const [modifier, setModifier] = useState(5)
  const [lastRoll, setLastRoll] = useState<number | null>(17)
  const [rollHistory, setRollHistory] = useState<string[]>(['17 + 5'])

  function rollNow() {
    const max = getDieMax(selectedDie)
    const raw = Math.floor(Math.random() * max) + 1
    setLastRoll(raw)
    const entry = `${raw} ${modifier >= 0 ? '+' : '-'} ${Math.abs(modifier)}`
    setRollHistory((prev) => [entry, ...prev].slice(0, 4))
  }

  const playersOnline = (myCharacters ?? []).filter((ch) => ch.type === 'pc')
  const onlineCount = playersOnline.length
  const activeCampaignGradient = isDarkMode
    ? [c.panelAlt, c.panel, c.bgDeep]
    : [c.surface, c.panelAlt, c.surface]
  const activeCampaignImageTint = isDarkMode ? c.overlay : c.panelAlt

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      <ScrollView
        style={styles.fill}
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + SPACING.lg,
            paddingHorizontal: isDesktop ? SPACING.lg : SPACING.md,
            gap: SPACING.md,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.board, isDesktop ? styles.boardDesktop : styles.boardMobile]}>
          <View style={[styles.mainCol, !isDesktop && styles.columnMobile]}>
            <View style={[styles.heroRow, isDesktop ? styles.heroRowDesktop : styles.heroRowMobile]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.heroTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
                  Your next chapter awaits.
                </Text>
                <Text style={[styles.heroSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  Here&apos;s what&apos;s happening in your world today.
                </Text>
              </View>

              <View style={[
                styles.heroActions,
                isDesktop ? styles.heroActionsDesktop : styles.heroActionsMobile,
                { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.md },
              ]}>
                <Ionicons name="search-outline" size={16} color={c.textFaint} />
                <TextInput
                  style={[styles.searchInput, { color: c.text, fontFamily: theme.fonts.body.family }]}
                  placeholder="Search anything..."
                  placeholderTextColor={c.textFaint}
                  value={search}
                  onChangeText={setSearch}
                />
                <TouchableOpacity
                  style={[styles.iconBtn, { borderColor: c.border + '88' }]}
                  onPress={() => router.push('/(app)/notes')}
                >
                  <Ionicons name="notifications-outline" size={16} color={c.textMuted} />
                </TouchableOpacity>
              </View>
            </View>

            {search.length >= 2 && (
              <View style={[styles.searchResults, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}> 
                {searchResults.length === 0 ? <Text style={[styles.searchEmpty, { color: c.textMuted }]}>No matching campaigns, characters, sessions, or notes.</Text> : searchResults.map((result) => (
                  <TouchableOpacity key={`${result.type}-${result.id}`} style={styles.searchResult} onPress={() => { setSearch(''); router.push(result.route as never) }}>
                    <View style={{ flex: 1 }}><Text style={[styles.searchResultTitle, { color: c.text }]} numberOfLines={1}>{result.title}</Text><Text style={[styles.searchResultMeta, { color: c.textMuted }]}>{result.type} · {result.subtitle}</Text></View>
                    <Ionicons name="arrow-forward" size={16} color={c.textFaint} />
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <View style={[styles.grid4, isDesktop ? styles.grid4Desktop : styles.grid4Mobile]}>
              <LinearGradient
                colors={activeCampaignGradient as [string, string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.card, !isDesktop && styles.columnMobile, styles.featureCard, { borderColor: c.border, borderRadius: b.lg }]}
              >
                {activeCampaign?.image_url ? (
                  <Image
                    source={{ uri: activeCampaign.image_url }}
                    style={[styles.featureImage, { borderTopLeftRadius: b.lg, borderBottomLeftRadius: b.lg }]}
                  />
                ) : (
                  <View style={[styles.featureImage, { backgroundColor: activeCampaignImageTint }]} />
                )}
                <View style={styles.featureBody}>
                  <Text style={[styles.miniLabel, { color: c.accent, fontFamily: theme.fonts.caption.family }]}>ACTIVE CAMPAIGN</Text>
                  <Text style={[styles.featureTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]} numberOfLines={1}>
                    {activeCampaign?.name ?? 'No Active Campaign'}
                  </Text>
                  <Text style={[styles.featureSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                    {upcomingSession?.title ?? 'Forge a new legend'}
                  </Text>
                  <TouchableOpacity
                    style={[styles.primaryBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
                    onPress={() => {
                      if (activeCampaign) router.push(`/(app)/campaigns/${activeCampaign.id}`)
                      else router.push('/(app)/campaigns/new')
                    }}
                  >
                    <Text style={[styles.btnText, { color: '#fff', fontFamily: theme.fonts.btn.family }]}>
                      {activeCampaign ? 'Resume Campaign' : 'Create Campaign'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>

              <View style={[styles.card, !isDesktop && styles.columnMobile, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
                <Text style={[styles.miniLabel, { color: c.accent, fontFamily: theme.fonts.caption.family }]}>NEXT SESSION</Text>
                <Text style={[styles.sessionDate, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
                  {upcomingSession?.scheduled_at
                    ? new Date(upcomingSession.scheduled_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
                    : 'No Date Set'}
                </Text>
                <Text style={[styles.featureSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  {upcomingSession?.scheduled_at
                    ? new Date(upcomingSession.scheduled_at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
                    : 'Schedule your next session'}
                </Text>
                <TouchableOpacity
                  style={[styles.ghostBtn, { borderColor: c.border + '77', borderRadius: b.md }]}
                  onPress={() => {
                    if (activeCampaign) router.push(`/(app)/campaigns/${activeCampaign.id}/sessions`)
                  }}
                >
                  <Text style={[styles.btnText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>View Details</Text>
                </TouchableOpacity>
              </View>

              <View style={[styles.card, !isDesktop && styles.columnMobile, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
                <Text style={[styles.miniLabel, { color: c.accent, fontFamily: theme.fonts.caption.family }]}>QUICK ACTIONS</Text>
                <View style={styles.quickStack}>
                  {QUICK_ACTIONS.map((action) => (
                    <TouchableOpacity
                      key={action.label}
                      accessibilityRole="button"
                      accessibilityLabel={action.label}
                      style={[styles.quickActionBtn, { borderColor: c.border + '77', backgroundColor: c.bg, borderRadius: b.md }]}
                      onPress={action.onPress}
                    >
                      <Ionicons name={action.icon} size={14} color={c.accent} />
                      <Text style={[styles.quickActionText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{action.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={[styles.card, !isDesktop && styles.columnMobile, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
                <Text style={[styles.miniLabel, { color: c.accent, fontFamily: theme.fonts.caption.family }]}>PLAYERS ONLINE</Text>
                <Text style={[styles.onlineCount, { color: c.success, fontFamily: theme.fonts.heading.family }]}>
                  {onlineCount} / {Math.max(onlineCount, 5)}
                </Text>
                <View style={{ gap: 8, marginTop: 8 }}>
                  {playersOnline.slice(0, 4).map((ch) => (
                    <View key={ch.id} style={styles.playerRow}>
                      <Text style={[styles.playerName, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                        {ch.name}
                      </Text>
                      <View style={[styles.onlineDot, { backgroundColor: c.success }]} />
                    </View>
                  ))}
                  {playersOnline.length === 0 && (
                    <Text style={[styles.featureSub, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>
                      No characters online
                    </Text>
                  )}
                </View>
              </View>
            </View>

            <View style={[styles.grid2, isDesktop ? styles.grid2Desktop : styles.grid2Mobile]}>
              <View style={[styles.card, !isDesktop && styles.columnMobile, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
                <View style={styles.cardHeaderRow}>
                  <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Recent Activity</Text>
                  <TouchableOpacity onPress={() => {
                    if (activeCampaign) router.push(`/(app)/campaigns/${activeCampaign.id}/sessions`)
                    else router.push('/(app)/campaigns')
                  }}>
                    <Text style={[styles.linkText, { color: c.accent, fontFamily: theme.fonts.caption.family }]}>View All</Text>
                  </TouchableOpacity>
                </View>
                <View style={{ gap: 10 }}>
                  {recentActivity.length > 0 ? recentActivity.map((item) => (
                    <View key={item.id} style={[styles.activityRow, { borderBottomColor: c.border + '55' }]}>
                      <Ionicons name="sparkles-outline" size={16} color={c.accent} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.activityPrimary, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                          {item.title ?? `Session #${item.session_number ?? ''} updated`}
                        </Text>
                        <Text style={[styles.activitySub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                          {item.scheduled_at ? new Date(item.scheduled_at).toLocaleDateString() : 'No scheduled date'}
                        </Text>
                      </View>
                      <Text style={[styles.activityTime, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                        {timeAgo(item.updated_at)}
                      </Text>
                    </View>
                  )) : (
                    <Text style={[styles.featureSub, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>
                      No recent activity yet.
                    </Text>
                  )}
                </View>
              </View>

              <View style={[styles.card, !isDesktop && styles.columnMobile, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
                <View style={styles.cardHeaderRow}>
                  <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Upcoming Session</Text>
                  <TouchableOpacity
                    onPress={() => {
                      if (activeCampaign) router.push(`/(app)/campaigns/${activeCampaign.id}/sessions`)
                    }}
                  >
                    <Text style={[styles.linkText, { color: c.accent, fontFamily: theme.fonts.caption.family }]}>Edit</Text>
                  </TouchableOpacity>
                </View>
                <Text style={[styles.upcomingTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]} numberOfLines={1}>
                  {upcomingSession?.title ?? 'No upcoming session'}
                </Text>
                <View style={{ gap: 8, marginTop: 8 }}>
                  <Text style={[styles.upcomingMeta, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                    <Ionicons name="calendar-outline" size={13} color={c.textMuted} /> {' '}
                    {upcomingSession?.scheduled_at
                      ? new Date(upcomingSession.scheduled_at).toLocaleString()
                      : 'Set a date and time'}
                  </Text>
                  <Text style={[styles.upcomingMeta, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                    <Ionicons name="people-outline" size={13} color={c.textMuted} /> {Math.max(playersOnline.length, 1)} Players
                  </Text>
                  <Text style={[styles.upcomingMeta, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                    <Ionicons name="location-outline" size={13} color={c.textMuted} /> {activeCampaign?.name ?? 'Realm TBD'}
                  </Text>
                </View>
                <View style={[styles.sessionPreview, { borderColor: c.border + '66', borderRadius: b.md }]}>
                  <Text style={[styles.featureSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                    Session notes preview appears here once your next session is planned.
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.cardHeaderRow}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Your Campaigns</Text>
              <TouchableOpacity
                style={[styles.smallPrimaryBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
                onPress={() => router.push('/(app)/campaigns/new')}
              >
                <Text style={[styles.smallPrimaryText, { color: '#fff', fontFamily: theme.fonts.btn.family }]}>+ New Campaign</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.grid3, isDesktop ? styles.grid3Desktop : styles.grid3Mobile]}>
              {campaignCards.map((campaign, idx) => (
                <TouchableOpacity
                  key={campaign.id}
                  style={[styles.campaignTile, { borderColor: c.border, borderRadius: b.lg }]}
                  onPress={() => router.push(`/(app)/campaigns/${campaign.id}`)}
                  activeOpacity={0.85}
                >
                  {campaign.image_url ? (
                    <Image
                      source={{ uri: campaign.image_url }}
                      style={[styles.tileArt, { borderTopLeftRadius: b.lg, borderTopRightRadius: b.lg }]}
                    />
                  ) : (
                    <LinearGradient
                      colors={[c.panelAlt, c.panel]}
                      style={[styles.tileArt, { borderTopLeftRadius: b.lg, borderTopRightRadius: b.lg }]}
                    />
                  )}
                  <View style={styles.tileBody}>
                    <Text style={[styles.tileTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]} numberOfLines={1}>
                      {campaign.name}
                    </Text>
                    <Text style={[styles.tileMeta, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                      {(campaign as any).setting ?? 'Fantasy Realm'}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
              {campaignCards.length === 0 && (
                <View style={[styles.card, !isDesktop && styles.columnMobile, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
                  <Text style={[styles.featureSub, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>
                    No campaigns yet. Create your first world.
                  </Text>
                </View>
              )}
            </View>
          </View>

            <View style={[styles.railCol, !isDesktop && styles.railColMobile]}>
            <View style={[styles.card, !isDesktop && styles.columnMobile, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
              <View style={styles.cardHeaderRow}>
                <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Combat Tracker</Text>
                <TouchableOpacity
                  style={[styles.ghostBtnSmall, { borderColor: c.primary + '88', borderRadius: b.md }]}
                  onPress={() => router.push('/(app)/combat' as any)}
                >
                  <Text style={[styles.linkText, { color: c.accent, fontFamily: theme.fonts.caption.family }]}>
                    {activeEncounter?.status === 'active' ? 'End Combat' : 'Open'}
                  </Text>
                </TouchableOpacity>
              </View>
              <Text style={[styles.miniLabel, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                ROUND {activeEncounter?.round ?? 0}
              </Text>
              <View style={{ gap: 8, marginTop: 8 }}>
                {sortedCombatants.slice(0, 6).map((cmb, idx) => {
                  const pct = hpPercent(cmb)
                  return (
                    <View key={cmb.id} style={[styles.combatantRow, { borderColor: c.border + '77', borderRadius: b.md, backgroundColor: idx === 0 ? c.primary + '22' : c.bg }]}>
                      <Text style={[styles.combatRank, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>{idx + 1}</Text>
                      <View style={{ flex: 1 }}>
                        <View style={styles.combatNameRow}>
                          <Text style={[styles.combatName, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                            {cmb.name}
                          </Text>
                          <Text style={[styles.combatHp, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                            {cmb.hp_current} / {cmb.hp_max}
                          </Text>
                        </View>
                        <View style={[styles.hpTrack, { backgroundColor: c.border + '66' }]}>
                          <View style={[styles.hpFill, { width: `${pct * 100}%` as any, backgroundColor: pct > 0.4 ? c.accent : c.danger }]} />
                        </View>
                      </View>
                    </View>
                  )
                })}
                {sortedCombatants.length === 0 && (
                  <Text style={[styles.featureSub, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>
                    No active encounter.
                  </Text>
                )}
              </View>
            </View>

            <View style={[styles.card, !isDesktop && styles.columnMobile, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
              <View style={styles.cardHeaderRow}>
                <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Quick Roll</Text>
                <Ionicons name="chevron-down" size={16} color={c.textFaint} />
              </View>
              <View style={styles.diceTabs}>
                {DICE_OPTIONS.map((die) => {
                  const active = selectedDie === die
                  return (
                    <TouchableOpacity
                      key={die}
                      style={[styles.dieTab, active && { borderBottomColor: c.primary, borderBottomWidth: 2 }]}
                      onPress={() => setSelectedDie(die)}
                    >
                      <Text style={[styles.dieTabText, { color: active ? c.accent : c.textMuted, fontFamily: theme.fonts.caption.family }]}>{die}</Text>
                    </TouchableOpacity>
                  )
                })}
              </View>

              <View style={styles.rollCenter}>
                <View style={[styles.dieDisplay, { borderColor: c.primary + '99', borderRadius: b.lg }]}>
                  <Text style={[styles.dieValue, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
                    {lastRoll ?? '--'}
                  </Text>
                </View>
                <Text style={[styles.modifierText, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
                  {modifier >= 0 ? `+${modifier}` : modifier}
                </Text>
              </View>

              <Text style={[styles.totalText, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
                Total: {(lastRoll ?? 0) + modifier}
              </Text>
              <View style={[styles.rollHistoryBox, { borderColor: c.border + '66', borderRadius: b.md }]}>
                <Text style={[styles.miniLabel, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>ROLL HISTORY</Text>
                <Text style={[styles.featureSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                  {rollHistory[0] ?? '--'}
                </Text>
              </View>

              <View style={styles.modRow}>
                <TouchableOpacity style={[styles.modBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={() => setModifier((m) => m - 1)}>
                  <Text style={[styles.modBtnText, { color: c.text }]}>-</Text>
                </TouchableOpacity>
                <View style={[styles.modRead, { borderColor: c.border, borderRadius: b.md }]}>
                  <Text style={[styles.modBtnText, { color: c.text }]}>{modifier}</Text>
                </View>
                <TouchableOpacity style={[styles.modBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={() => setModifier((m) => m + 1)}>
                  <Text style={[styles.modBtnText, { color: c.text }]}>+</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={[styles.rollBtn, { backgroundColor: c.primary, borderRadius: b.md }]} onPress={rollNow}>
                <Text style={[styles.btnText, { color: '#fff', fontFamily: theme.fonts.btn.family }]}>Roll</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        <View style={{ height: SPACING.xl }} />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: { paddingBottom: SPACING.xl },
  board: { gap: SPACING.md },
  boardDesktop: { flexDirection: 'row', alignItems: 'flex-start' },
  boardMobile: { flexDirection: 'column' },
  mainCol: { flex: 1, gap: SPACING.md },
  railCol: { width: 360, gap: SPACING.md },
  railColMobile: { width: '100%' },
  heroRow: { gap: SPACING.md },
  heroRowDesktop: { flexDirection: 'row', alignItems: 'center' },
  heroRowMobile: { flexDirection: 'column' },
  heroTitle: { fontSize: 28, fontWeight: '800' },
  heroSub: { fontSize: 14 },
  heroActions: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, paddingHorizontal: SPACING.sm, paddingVertical: 8 },
  heroActionsDesktop: { minWidth: 320, width: 360 },
  heroActionsMobile: { width: '100%' },
  searchInput: { flex: 1, fontSize: 14, paddingHorizontal: 8, paddingVertical: 4 },
  searchResults: { borderWidth: 1, padding: 6, gap: 2, zIndex: 10 },
  searchResult: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, paddingVertical: 9 },
  searchResultTitle: { fontSize: 14, fontWeight: '700' },
  searchResultMeta: { fontSize: 11, marginTop: 2 },
  searchEmpty: { padding: 12, fontSize: 13 },
  iconBtn: { borderWidth: 1, width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  grid4: { gap: SPACING.md },
  grid4Desktop: { flexDirection: 'row', flexWrap: 'wrap' },
  grid4Mobile: { flexDirection: 'column' },
  grid2: { gap: SPACING.md },
  grid2Desktop: { flexDirection: 'row' },
  grid2Mobile: { flexDirection: 'column' },
  grid3: { gap: SPACING.md },
  grid3Desktop: { flexDirection: 'row' },
  grid3Mobile: { flexDirection: 'column' },
  columnMobile: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto' },
  card: { borderWidth: 1, padding: SPACING.md, flex: 1, minWidth: 220 },
  featureCard: { padding: 0, overflow: 'hidden', minWidth: 300, flexDirection: 'row', minHeight: 220 },
  featureImage: { width: 86 },
  featureBody: { flex: 1, padding: SPACING.md, gap: 8 },
  miniLabel: { fontSize: 11, letterSpacing: 1.1 },
  featureTitle: { fontSize: 23, fontWeight: '700' },
  featureSub: { fontSize: 13, lineHeight: 18 },
  primaryBtn: { marginTop: 10, alignItems: 'center', paddingVertical: 11, paddingHorizontal: 12 },
  btnText: { fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
  ghostBtn: { marginTop: 12, alignItems: 'center', borderWidth: 1, paddingVertical: 10, paddingHorizontal: 12 },
  sessionDate: { fontSize: 24, fontWeight: '800', marginTop: 8 },
  quickStack: { gap: 8, marginTop: 10 },
  quickActionBtn: { flexDirection: 'row', gap: 8, alignItems: 'center', borderWidth: 1, paddingHorizontal: 10, paddingVertical: 10 },
  quickActionText: { fontSize: 13 },
  onlineCount: { fontSize: 30, fontWeight: '800', marginTop: 8 },
  playerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  playerName: { fontSize: 13, flex: 1 },
  onlineDot: { width: 8, height: 8, borderRadius: 4, marginLeft: 8 },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  sectionTitle: { fontSize: 22, fontWeight: '700' },
  linkText: { fontSize: 12, letterSpacing: 0.9 },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 10, borderBottomWidth: 1 },
  activityPrimary: { fontSize: 14, fontWeight: '600' },
  activitySub: { fontSize: 12, marginTop: 2 },
  activityTime: { fontSize: 10, minWidth: 58, textAlign: 'right' },
  upcomingTitle: { fontSize: 20, fontWeight: '700', marginTop: 6 },
  upcomingMeta: { fontSize: 13 },
  sessionPreview: { borderWidth: 1, padding: 12, marginTop: 12 },
  smallPrimaryBtn: { paddingHorizontal: 12, paddingVertical: 9 },
  smallPrimaryText: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  campaignTile: { flex: 1, borderWidth: 1, minWidth: 220, overflow: 'hidden' },
  tileArt: { height: 140 },
  tileBody: { padding: SPACING.md },
  tileTitle: { fontSize: 24, fontWeight: '700' },
  tileMeta: { fontSize: 13, marginTop: 2 },
  ghostBtnSmall: { borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6 },
  combatantRow: { borderWidth: 1, paddingHorizontal: 10, paddingVertical: 10, flexDirection: 'row', gap: 8, alignItems: 'center' },
  combatRank: { width: 16, fontSize: 11, textAlign: 'center' },
  combatNameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4, gap: 8 },
  combatName: { fontSize: 13, flex: 1 },
  combatHp: { fontSize: 10 },
  hpTrack: { height: 4, borderRadius: 999, overflow: 'hidden' },
  hpFill: { height: 4 },
  diceTabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)', marginBottom: 14 },
  dieTab: { paddingVertical: 8, paddingHorizontal: 10 },
  dieTabText: { fontSize: 12, letterSpacing: 0.8 },
  rollCenter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 8 },
  dieDisplay: { width: 96, height: 96, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  dieValue: { fontSize: 42, fontWeight: '800' },
  modifierText: { fontSize: 36, fontWeight: '700' },
  totalText: { textAlign: 'center', fontSize: 20, fontWeight: '700', marginBottom: 12 },
  rollHistoryBox: { borderWidth: 1, padding: 10, marginBottom: 10 },
  modRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  modBtn: { flex: 1, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10 },
  modRead: { width: 72, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10 },
  modBtnText: { fontSize: 16, fontWeight: '700' },
  rollBtn: { alignItems: 'center', justifyContent: 'center', paddingVertical: 12 },
})
