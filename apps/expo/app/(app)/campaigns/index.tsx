import { useEffect, useMemo, useState } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Platform,
  useWindowDimensions,
  Image,
  Alert,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  useCampaigns,
  useCampaignMembers,
  useCharacters,
  useLocations,
  useNotes,
  useSessions,
  useMyInvitations,
  useAcceptInvitation,
  useDeclineInvitation,
} from '@runechronicle/api'
import type { CampaignWithDM, Session } from '@runechronicle/types'
import { CampaignCard } from '@/components/CampaignCard'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

function formatDate(date: string | null | undefined): string {
  if (!date) return 'TBD'
  return new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatSessionTime(s: Session): string {
  if (!s.scheduled_at) return 'No schedule'
  return `${new Date(s.scheduled_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} · ${new Date(s.scheduled_at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`
}

export default function CampaignListScreen() {
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const isDesktop = Platform.OS === 'web' && width >= 1200

  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders

  const { data: campaigns, isLoading, refetch, isRefetching } = useCampaigns()
  const { data: myInvitations } = useMyInvitations()
  const acceptInvitation = useAcceptInvitation()
  const declineInvitation = useDeclineInvitation()
  const [search, setSearch] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const list = (campaigns ?? []) as CampaignWithDM[]
    if (!search.trim()) return list
    const q = search.toLowerCase()
    return list.filter((cp) =>
      cp.name.toLowerCase().includes(q)
      || (cp.dungeon_master?.display_name ?? cp.dungeon_master?.username ?? '').toLowerCase().includes(q)
      || cp.status.toLowerCase().includes(q)
    )
  }, [campaigns, search])

  useEffect(() => {
    if (filtered.length === 0) {
      setSelectedCampaignId(null)
      return
    }
    if (!selectedCampaignId || !filtered.some((cp) => cp.id === selectedCampaignId)) {
      setSelectedCampaignId(filtered[0].id)
    }
  }, [filtered, selectedCampaignId])

  const selectedCampaign = useMemo(
    () => filtered.find((cp) => cp.id === selectedCampaignId) ?? null,
    [filtered, selectedCampaignId]
  )
  const campaignNameById = useMemo(() => {
    const map = new Map<string, string>()
    ;(campaigns ?? []).forEach((cp) => map.set(cp.id, cp.name))
    return map
  }, [campaigns])

  async function handleAcceptInvite(token: string) {
    try {
      await acceptInvitation.mutateAsync({ token })
      Alert.alert('Invitation accepted', 'You have joined the campaign.')
      refetch()
    } catch (err) {
      Alert.alert('Accept failed', (err as Error).message)
    }
  }

  async function handleDeclineInvite(token: string) {
    try {
      await declineInvitation.mutateAsync({ token })
      Alert.alert('Invitation declined')
    } catch (err) {
      Alert.alert('Decline failed', (err as Error).message)
    }
  }

  const selectedId = selectedCampaign?.id ?? ''
  const { data: sessions } = useSessions(selectedId)
  const { data: notes } = useNotes(selectedId)
  const { data: members } = useCampaignMembers(selectedId)
  const { data: npcs } = useCharacters(selectedId, 'npc')
  const { data: locations } = useLocations(selectedId)

  const upcomingSession = useMemo(
    () =>
      (sessions ?? [])
        .filter((s) => s.status === 'planned')
        .sort((a, b) => (a.scheduled_at ?? '').localeCompare(b.scheduled_at ?? ''))[0] ?? null,
    [sessions]
  )

  const recentSessions = useMemo(
    () =>
      [...(sessions ?? [])]
        .filter((s) => s.status !== 'planned')
        .sort((a, b) => (b.played_at ?? b.scheduled_at ?? b.created_at).localeCompare(a.played_at ?? a.scheduled_at ?? a.created_at))
        .slice(0, 4),
    [sessions]
  )

  const recentNotes = useMemo(
    () =>
      [...(notes ?? [])]
        .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
        .slice(0, 4),
    [notes]
  )

  const locationList = useMemo(
    () => [...(locations ?? [])].slice(0, 4),
    [locations]
  )

  const npcList = useMemo(
    () => [...(npcs ?? [])].slice(0, 3),
    [npcs]
  )

  if (!isDesktop) {
    return (
      <View style={[styles.fill, { backgroundColor: c.bg }]}>
        <View style={[styles.header, { paddingTop: insets.top + SPACING.sm, backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
          <Text style={[styles.screenTitle, { color: c.text, fontFamily: theme.fonts.caption.family }]}>
            CAMPAIGNS
          </Text>
          <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} onPress={() => setShowSearch((v) => !v)}>
            <Ionicons name={showSearch ? 'search' : 'search-outline'} size={22} color={showSearch ? c.primary : c.textMuted} />
          </TouchableOpacity>
        </View>

        <View style={[styles.titleBar, { backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
          <Text style={[styles.pageTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Campaigns</Text>
          {showSearch && (
            <View style={[styles.searchBar, { backgroundColor: c.bg, borderColor: c.border }]}>
              <Ionicons name="search-outline" size={16} color={c.textMuted} />
              <TextInput
                style={[styles.searchInput, { color: c.text, fontFamily: theme.fonts.body.family }]}
                placeholder="Search campaigns..."
                placeholderTextColor={c.textFaint}
                value={search}
                onChangeText={setSearch}
                autoFocus
              />
            </View>
          )}
        </View>

        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={c.primary} size="large" />
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={c.primary} />}
            renderItem={({ item }) => <CampaignCard campaign={item} onPress={() => router.push(`/(app)/campaigns/${item.id}`)} />}
            ListHeaderComponent={
              myInvitations && myInvitations.length > 0 ? (
                <View style={[styles.invitePanel, { borderColor: c.primary + '55', backgroundColor: c.surface, borderRadius: b.md }]}>
                  <Text style={[styles.inviteTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
                    Pending Invitations ({myInvitations.length})
                  </Text>
                  {myInvitations.slice(0, 3).map((inv) => (
                    <View key={inv.id} style={[styles.inviteRow, { borderBottomColor: c.border + '66' }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.inviteCampaign, { color: c.text, fontFamily: theme.fonts.body.family }]}>
                          {campaignNameById.get(inv.campaign_id) ?? 'Campaign Invitation'}
                        </Text>
                        <Text style={[styles.inviteMeta, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                          Role: {inv.role.replace('_', ' ')} · Expires {formatDate(inv.expires_at)}
                        </Text>
                      </View>
                      <View style={styles.inviteActions}>
                        <TouchableOpacity
                          style={[styles.inviteBtn, { backgroundColor: c.primary }]}
                          disabled={acceptInvitation.isPending || declineInvitation.isPending}
                          onPress={() => handleAcceptInvite(inv.token)}
                        >
                          <Text style={[styles.inviteBtnText, { color: '#fff', fontFamily: theme.fonts.btn.family }]}>Accept</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.inviteBtn, { backgroundColor: c.surface, borderColor: c.border, borderWidth: 1 }]}
                          disabled={acceptInvitation.isPending || declineInvitation.isPending}
                          onPress={() => handleDeclineInvite(inv.token)}
                        >
                          <Text style={[styles.inviteBtnText, { color: c.textMuted, fontFamily: theme.fonts.btn.family }]}>Decline</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              ) : null
            }
            ListEmptyComponent={(
              <View style={styles.empty}>
                <Ionicons name="book-outline" size={48} color={c.textFaint} />
                <Text style={[styles.emptyTitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  {search ? 'No campaigns found' : 'No Campaigns Yet'}
                </Text>
              </View>
            )}
          />
        )}

        <TouchableOpacity style={[styles.fab, { backgroundColor: c.primary }]} onPress={() => router.push('/(app)/campaigns/new')} activeOpacity={0.85}>
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      <ScrollView
        style={styles.fill}
        contentContainerStyle={{
          paddingTop: insets.top + SPACING.lg,
          paddingHorizontal: SPACING.lg,
          paddingBottom: SPACING.lg,
          gap: SPACING.md,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.webTopRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.webPageTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Campaigns</Text>
            <Text style={[styles.webPageSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              Manage your worlds, sessions, and story.
            </Text>
          </View>
          <View style={[styles.webSearch, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.md }]}>
            <Ionicons name="search-outline" size={16} color={c.textFaint} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search campaigns, players, notes..."
              placeholderTextColor={c.textFaint}
              style={[styles.webSearchInput, { color: c.text, fontFamily: theme.fonts.body.family }]}
            />
            <Ionicons name="search-outline" size={16} color={c.textFaint} />
          </View>
          <TouchableOpacity
            style={[styles.newButton, { backgroundColor: c.primary, borderRadius: b.md }]}
            onPress={() => router.push('/(app)/campaigns/new')}
          >
            <Ionicons name="add" size={18} color="#fff" />
            <Text style={[styles.newButtonText, { color: '#fff', fontFamily: theme.fonts.btn.family }]}>New Campaign</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.webBoard}>
          <View style={[styles.leftRail, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
            <View style={styles.railHead}>
              <Text style={[styles.railTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>All Campaigns</Text>
            </View>
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: SPACING.sm }}>
              {filtered.map((cp) => {
                const active = cp.id === selectedCampaignId
                return (
                  <TouchableOpacity
                    key={cp.id}
                    style={[
                      styles.railCard,
                      {
                        borderColor: active ? c.primary : c.border + '99',
                        backgroundColor: active ? c.primary + '14' : c.bg,
                        borderRadius: b.md,
                      },
                    ]}
                    onPress={() => {
                      setSelectedCampaignId(cp.id)
                      router.push(`/(app)/campaigns/${cp.id}`)
                    }}
                  >
                    {cp.image_url ? (
                      <Image source={{ uri: cp.image_url }} style={[styles.railThumb, { borderRadius: b.sm }]} />
                    ) : (
                      <View style={[styles.railThumb, { backgroundColor: active ? c.primary + '40' : c.border + '40', borderRadius: b.sm }]} />
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.railCardTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]} numberOfLines={1}>
                        {cp.name}
                      </Text>
                      <Text style={[styles.railCardSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                        DM: {cp.dungeon_master?.display_name ?? cp.dungeon_master?.username ?? 'Unknown'}
                      </Text>
                      <Text style={[styles.railCardMeta, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                        • Updated {formatDate(cp.updated_at)} • {cp.status}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )
              })}
              <TouchableOpacity
                style={[styles.createCampaignBtn, { borderColor: c.primary + '66', borderRadius: b.md }]}
                onPress={() => router.push('/(app)/campaigns/new')}
              >
                <Ionicons name="add" size={16} color={c.primary} />
                <Text style={[styles.createCampaignText, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>Create New Campaign</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          <View style={[styles.centerPane, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
            {!selectedCampaign ? (
              <View style={styles.emptyCenter}>
                <Text style={[styles.emptyTitle, { color: c.textMuted, fontFamily: theme.fonts.heading.family }]}>
                  No campaigns found
                </Text>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: SPACING.md }}>
                <Text style={[styles.backLink, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>← Back to Campaigns</Text>

                <View style={[styles.heroCard, { borderColor: c.border + '99', borderRadius: b.lg }]}>
                  <View style={[styles.heroImage, { backgroundColor: c.border + '40' }]}>
                    {selectedCampaign.image_url ? (
                      <Image source={{ uri: selectedCampaign.image_url }} style={styles.heroImageFill} />
                    ) : null}
                  </View>
                  <View style={styles.heroInfo}>
                    <View style={styles.heroHeader}>
                      <View>
                        <Text style={[styles.heroName, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{selectedCampaign.name}</Text>
                        <Text style={[styles.heroRegion, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                          {(selectedCampaign.settings?.region as string) ?? 'Unknown Region'}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={[styles.editBtn, { borderColor: c.border + '99', borderRadius: b.md }]}
                        onPress={() => router.push(`/(app)/campaigns/${selectedCampaign.id}/edit`)}
                      >
                        <Ionicons name="create-outline" size={14} color={c.textMuted} />
                        <Text style={[styles.editBtnText, { color: c.textMuted, fontFamily: theme.fonts.btn.family }]}>Edit Campaign</Text>
                      </TouchableOpacity>
                    </View>
                    <View style={styles.heroStatsRow}>
                      <Text style={[styles.heroMeta, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>DM: {selectedCampaign.dungeon_master?.display_name ?? 'You'}</Text>
                      <Text style={[styles.heroMeta, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Players: {members?.length ?? 0}</Text>
                      <Text style={[styles.heroMeta, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Started: {formatDate(selectedCampaign.started_at ?? selectedCampaign.created_at)}</Text>
                      <Text style={[styles.heroMeta, { color: c.success, fontFamily: theme.fonts.body.family }]}>● {selectedCampaign.status}</Text>
                    </View>
                  </View>
                </View>

                <View style={[styles.tabsRow, { borderBottomColor: c.border + '66' }]}>
                  {[
                    { label: 'Overview', route: `/(app)/campaigns/${selectedCampaign.id}` },
                    { label: 'Players', route: `/(app)/campaigns/${selectedCampaign.id}/members` },
                    { label: 'Sessions', route: `/(app)/campaigns/${selectedCampaign.id}/sessions` },
                    { label: 'Notes', route: `/(app)/campaigns/${selectedCampaign.id}/notes` },
                    { label: 'World', route: `/(app)/campaigns/${selectedCampaign.id}/world` },
                    { label: 'NPCs', route: `/(app)/campaigns/${selectedCampaign.id}/characters` },
                    { label: 'Locations', route: `/(app)/campaigns/${selectedCampaign.id}/world/locations` },
                    { label: 'Maps', route: `/(app)/campaigns/${selectedCampaign.id}/maps` },
                    { label: 'Items', route: `/(app)/campaigns/${selectedCampaign.id}` },
                  ].map((tab, idx) => (
                    <TouchableOpacity
                      key={tab.label}
                      onPress={() => router.push(tab.route as any)}
                      style={{ paddingVertical: 4 }}
                    >
                      <Text
                        style={[
                          styles.tabText,
                          {
                            color: idx === 0 ? c.primary : c.textMuted,
                            borderBottomColor: idx === 0 ? c.primary : 'transparent',
                            fontFamily: theme.fonts.body.family,
                          },
                        ]}
                      >
                        {tab.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.detailGrid}>
                  <View style={{ flex: 1, gap: SPACING.md }}>
                    <View style={[styles.panelCard, { borderColor: c.border + '99', backgroundColor: c.bg, borderRadius: b.md }]}>
                      <Text style={[styles.panelTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Campaign Description</Text>
                      <Text style={[styles.panelBody, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                        {selectedCampaign.description ?? 'No campaign description yet.'}
                      </Text>
                    </View>
                    <View style={[styles.panelCard, { borderColor: c.border + '99', backgroundColor: c.bg, borderRadius: b.md }]}>
                      <Text style={[styles.panelTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Current Story Hook</Text>
                      <Text style={[styles.panelBody, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                        {recentNotes[0]?.content ?? 'Add a note to track your current story hook.'}
                      </Text>
                    </View>
                    <View style={[styles.panelCard, { borderColor: c.border + '99', backgroundColor: c.bg, borderRadius: b.md }]}>
                      <Text style={[styles.panelTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Important Links & Handouts</Text>
                      {(recentNotes.length > 0 ? recentNotes : [null, null, null]).slice(0, 4).map((n, idx) => (
                        <View key={idx} style={[styles.linkRow, { borderColor: c.border + '55', borderRadius: b.sm }]}>
                          <Ionicons name="document-text-outline" size={14} color={c.textMuted} />
                          <Text style={[styles.linkText, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                            {n?.title ?? `Handout ${idx + 1}`}
                          </Text>
                          <Ionicons name="open-outline" size={14} color={c.textFaint} />
                        </View>
                      ))}
                    </View>
                  </View>

                  <View style={{ width: 300, gap: SPACING.md }}>
                    <View style={[styles.panelCard, { borderColor: c.border + '99', backgroundColor: c.bg, borderRadius: b.md }]}>
                      <Text style={[styles.panelTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Campaign Stats</Text>
                      <View style={styles.statRow}>
                        <Text style={[styles.statLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Total Sessions</Text>
                        <Text style={[styles.statValue, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{sessions?.length ?? 0}</Text>
                      </View>
                      <View style={styles.statRow}>
                        <Text style={[styles.statLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Recent Notes</Text>
                        <Text style={[styles.statValue, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{notes?.length ?? 0}</Text>
                      </View>
                      <View style={styles.statRow}>
                        <Text style={[styles.statLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Next Session</Text>
                        <Text style={[styles.statValue, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{formatDate(upcomingSession?.scheduled_at)}</Text>
                      </View>
                    </View>
                    <View style={[styles.panelCard, { borderColor: c.border + '99', backgroundColor: c.bg, borderRadius: b.md }]}>
                      <Text style={[styles.panelTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Key Locations</Text>
                      {(locationList.length > 0 ? locationList : [{ id: 'placeholder-1', name: 'No locations yet' } as any]).map((loc: any) => (
                        <View key={loc.id} style={styles.locationRow}>
                          <Ionicons name="location-outline" size={14} color={c.textMuted} />
                          <Text style={[styles.locationText, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                            {loc.name}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              </ScrollView>
            )}
          </View>

          <View style={styles.rightRail}>
            {myInvitations && myInvitations.length > 0 ? (
              <View style={[styles.railPanel, { borderColor: c.primary + '55', backgroundColor: c.surface, borderRadius: b.lg }]}>
                <View style={styles.railHead}>
                  <Text style={[styles.railTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Pending Invites</Text>
                  <Text style={[styles.viewAll, { color: c.primary, fontFamily: theme.fonts.caption.family }]}>{myInvitations.length}</Text>
                </View>
                {myInvitations.slice(0, 4).map((inv) => (
                  <View key={inv.id} style={[styles.recentRow, { borderBottomColor: c.border + '55' }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.recentTitle, { color: c.text, fontFamily: theme.fonts.body.family }]}>
                        {campaignNameById.get(inv.campaign_id) ?? 'Campaign Invitation'}
                      </Text>
                      <Text style={[styles.recentSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                        {inv.role.replace('_', ' ')} · Expires {formatDate(inv.expires_at)}
                      </Text>
                      <View style={styles.webInviteActions}>
                        <TouchableOpacity
                          style={[styles.webInviteBtn, { backgroundColor: c.primary, borderRadius: b.sm }]}
                          disabled={acceptInvitation.isPending || declineInvitation.isPending}
                          onPress={() => handleAcceptInvite(inv.token)}
                        >
                          <Text style={[styles.sessionBtnText, { color: '#fff', fontFamily: theme.fonts.btn.family }]}>Accept</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.webInviteBtn, { borderColor: c.border, borderWidth: 1, borderRadius: b.sm }]}
                          disabled={acceptInvitation.isPending || declineInvitation.isPending}
                          onPress={() => handleDeclineInvite(inv.token)}
                        >
                          <Text style={[styles.sessionBtnText, { color: c.textMuted, fontFamily: theme.fonts.btn.family }]}>Decline</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            <View style={[styles.railPanel, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
              <View style={styles.railHead}>
                <Text style={[styles.railTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Upcoming Session</Text>
              </View>
              <Text style={[styles.upcomingTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
                {upcomingSession?.title ?? 'No upcoming session'}
              </Text>
              <Text style={[styles.upcomingMeta, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                {upcomingSession ? formatSessionTime(upcomingSession) : 'Plan your next session'}
              </Text>
              <Text style={[styles.upcomingMeta, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                {members?.length ?? 0} Players
              </Text>
              <TouchableOpacity
                style={[styles.sessionBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
                onPress={() => {
                  if (selectedCampaign) router.push(`/(app)/campaigns/${selectedCampaign.id}/sessions`)
                }}
              >
                <Text style={[styles.sessionBtnText, { color: '#fff', fontFamily: theme.fonts.btn.family }]}>View Session Details</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.railPanel, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
              <View style={styles.railHead}>
                <Text style={[styles.railTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Recent Sessions</Text>
                <Text style={[styles.viewAll, { color: c.primary, fontFamily: theme.fonts.caption.family }]}>View All</Text>
              </View>
              {(recentSessions.length > 0 ? recentSessions : [null, null, null]).slice(0, 4).map((s, idx) => (
                <View key={s?.id ?? `placeholder-rs-${idx}`} style={[styles.recentRow, { borderBottomColor: c.border + '55' }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.recentTitle, { color: c.text, fontFamily: theme.fonts.body.family }]}>
                      {s?.title ?? `Session ${idx + 1}`}
                    </Text>
                    <Text style={[styles.recentSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                      {s?.played_at ? formatDate(s.played_at) : s?.scheduled_at ? formatDate(s.scheduled_at) : 'No date'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={[styles.railPanel, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
              <View style={styles.railHead}>
                <Text style={[styles.railTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Important NPCs</Text>
                <Text style={[styles.viewAll, { color: c.primary, fontFamily: theme.fonts.caption.family }]}>View All</Text>
              </View>
              {(npcList.length > 0 ? npcList : [null, null, null]).slice(0, 3).map((npc, idx) => (
                <View key={npc?.id ?? `npc-placeholder-${idx}`} style={[styles.npcRow, { borderBottomColor: c.border + '55' }]}>
                  <View style={[styles.npcAvatar, { backgroundColor: c.primary + '33', borderRadius: b.full }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.npcName, { color: c.text, fontFamily: theme.fonts.body.family }]}>
                      {npc?.name ?? `NPC ${idx + 1}`}
                    </Text>
                    <Text style={[styles.npcSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                      {npc?.description ?? 'Add NPCs to your campaign to track them here.'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, borderBottomWidth: 1 },
  screenTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 2.5, textTransform: 'uppercase' },
  titleBar: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, borderBottomWidth: 1, gap: SPACING.sm },
  pageTitle: { fontSize: 28, fontWeight: '800', marginTop: SPACING.sm },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, borderWidth: 1, borderRadius: 10, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  searchInput: { flex: 1, fontSize: 14, paddingVertical: 0 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: 100 },
  invitePanel: { borderWidth: 1, padding: SPACING.md, marginBottom: SPACING.md },
  inviteTitle: { fontSize: 18, fontWeight: '700', marginBottom: SPACING.sm },
  inviteRow: { paddingVertical: SPACING.sm, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  inviteCampaign: { fontSize: 14, fontWeight: '700' },
  inviteMeta: { fontSize: 12, marginTop: 2 },
  inviteActions: { flexDirection: 'row', gap: 6 },
  inviteBtn: { height: 30, minWidth: 64, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  inviteBtnText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60, gap: SPACING.sm },
  emptyTitle: { fontSize: 16, fontWeight: '600' },
  fab: { position: 'absolute', bottom: 90, right: SPACING.lg, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  webTopRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  webPageTitle: { fontSize: 42, fontWeight: '800' },
  webPageSub: { fontSize: 14, marginTop: 3 },
  webSearch: { flex: 1, maxWidth: 620, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: SPACING.md, height: 44 },
  webSearchInput: { flex: 1, fontSize: 14, paddingVertical: 0 },
  newButton: { height: 44, paddingHorizontal: SPACING.md + 2, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  newButtonText: { fontSize: 13, fontWeight: '700', letterSpacing: 0.6 },
  webBoard: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  leftRail: { width: 320, borderWidth: 1, padding: SPACING.md, gap: SPACING.sm, maxHeight: 980 },
  centerPane: { flex: 1, minHeight: 980, borderWidth: 1, padding: SPACING.md },
  rightRail: { width: 340, gap: SPACING.md },
  railPanel: { borderWidth: 1, padding: SPACING.md, gap: SPACING.sm },
  railHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  railTitle: { fontSize: 30, fontWeight: '700' },
  railCard: { borderWidth: 1, padding: 8, flexDirection: 'row', gap: SPACING.sm, alignItems: 'center' },
  railThumb: { width: 76, height: 76 },
  railCardTitle: { fontSize: 24, fontWeight: '700' },
  railCardSub: { fontSize: 12, marginTop: 2 },
  railCardMeta: { fontSize: 10, marginTop: 4 },
  createCampaignBtn: { borderWidth: 1, height: 46, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, marginTop: 6 },
  createCampaignText: { fontSize: 13, fontWeight: '700' },
  emptyCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  backLink: { fontSize: 13 },
  heroCard: { borderWidth: 1, overflow: 'hidden', flexDirection: 'row' },
  heroImage: { width: 360, minHeight: 190 },
  heroImageFill: { width: '100%', height: '100%', resizeMode: 'cover' },
  heroInfo: { flex: 1, padding: SPACING.md, gap: SPACING.sm },
  heroHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm },
  heroName: { fontSize: 42, fontWeight: '800' },
  heroRegion: { fontSize: 14, marginTop: 2 },
  editBtn: { borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 8 },
  editBtnText: { fontSize: 12, fontWeight: '700' },
  heroStatsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  heroMeta: { fontSize: 12 },
  tabsRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, borderBottomWidth: 1, paddingBottom: SPACING.xs },
  tabText: { fontSize: 12, paddingBottom: 6, borderBottomWidth: 2 },
  detailGrid: { flexDirection: 'row', gap: SPACING.md },
  panelCard: { borderWidth: 1, padding: SPACING.md, gap: SPACING.sm },
  panelTitle: { fontSize: 30, fontWeight: '700' },
  panelBody: { fontSize: 13, lineHeight: 20 },
  linkRow: { borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 9 },
  linkText: { flex: 1, fontSize: 13 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  statLabel: { fontSize: 13 },
  statValue: { fontSize: 30, fontWeight: '700' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  locationText: { fontSize: 13, flex: 1 },
  upcomingTitle: { fontSize: 30, fontWeight: '700' },
  upcomingMeta: { fontSize: 13 },
  sessionBtn: { marginTop: 8, height: 38, alignItems: 'center', justifyContent: 'center' },
  sessionBtnText: { fontSize: 12, fontWeight: '700' },
  webInviteActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  webInviteBtn: { height: 30, minWidth: 78, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  viewAll: { fontSize: 11, letterSpacing: 0.8 },
  recentRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, borderBottomWidth: 1 },
  recentTitle: { fontSize: 14, fontWeight: '600' },
  recentSub: { fontSize: 12, marginTop: 1 },
  npcRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, paddingVertical: 9 },
  npcAvatar: { width: 42, height: 42 },
  npcName: { fontSize: 13, fontWeight: '700' },
  npcSub: { fontSize: 12, marginTop: 2 },
})
