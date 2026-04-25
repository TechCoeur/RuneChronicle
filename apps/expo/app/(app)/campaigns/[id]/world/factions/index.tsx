import { useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import {
  useCampaign,
  useCharacters,
  useDeleteFaction,
  useFactionMembers,
  useFactions,
} from '@runechronicle/api'
import type { CharacterWithPlayer, Faction } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'
import { generateFactionImageUrl, readFactionMeta } from '@/utils/factionMeta'

type PanelTab = 'overview' | 'goals' | 'relationships' | 'members' | 'history' | 'notes'

const PANEL_TABS: Array<{ key: PanelTab; label: string }> = [
  { key: 'overview', label: 'Overview' },
  { key: 'goals', label: 'Goals' },
  { key: 'relationships', label: 'Relationships' },
  { key: 'members', label: 'Members' },
  { key: 'history', label: 'History' },
  { key: 'notes', label: 'Notes' },
]

function valueLevelColor(label: string, colors: { danger: string; warning: string; success: string; primary: string; textMuted: string }): string {
  const v = label.toLowerCase()
  if (v.includes('deadly') || v.includes('very high') || v.includes('high')) return colors.danger
  if (v.includes('low')) return colors.primary
  if (v.includes('safe')) return colors.success
  if (v.includes('moderate')) return colors.warning
  return colors.textMuted
}

export default function FactionsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: campaign } = useCampaign(id)
  const { data: factions = [], isLoading } = useFactions(id)
  const { data: characters = [] } = useCharacters(id)
  const deleteFaction = useDeleteFaction()
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { width } = useWindowDimensions()
  const isDesktop = Platform.OS === 'web' && width >= 1200

  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [activePanelTab, setActivePanelTab] = useState<PanelTab>('overview')

  const filteredFactions = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return factions
    return factions.filter((fac) => {
      const parsed = readFactionMeta(fac)
      return (
        fac.name.toLowerCase().includes(q) ||
        (fac.alignment ?? '').toLowerCase().includes(q) ||
        (parsed.meta.region ?? '').toLowerCase().includes(q) ||
        (parsed.meta.type ?? '').toLowerCase().includes(q)
      )
    })
  }, [factions, search])

  useEffect(() => {
    if (!selectedId && filteredFactions[0]) setSelectedId(filteredFactions[0].id)
    if (selectedId && !filteredFactions.find((fac) => fac.id === selectedId) && filteredFactions[0]) {
      setSelectedId(filteredFactions[0].id)
    }
  }, [filteredFactions, selectedId])

  const selectedFaction = useMemo(
    () => filteredFactions.find((fac) => fac.id === selectedId) ?? filteredFactions[0] ?? null,
    [filteredFactions, selectedId]
  )

  const { data: factionMembers = [] } = useFactionMembers(selectedFaction?.id ?? '')

  const selectedMetaBundle = selectedFaction ? readFactionMeta(selectedFaction) : null
  const selectedMeta = selectedMetaBundle?.meta
  const selectedNotes = selectedMetaBundle?.notesText ?? ''
  const factionMemberCharacters = useMemo(() => {
    const ids = new Set(factionMembers.map((fm) => fm.character_id))
    return (characters as CharacterWithPlayer[]).filter((char) => ids.has(char.id))
  }, [characters, factionMembers])

  async function handleDelete(faction: Faction) {
    Alert.alert('Delete Faction', `Delete "${faction.name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteFaction.mutateAsync({ id: faction.id, campaignId: id })
            if (selectedId === faction.id) setSelectedId('')
          } catch (err) {
            Alert.alert('Error', (err as Error).message)
          }
        },
      },
    ])
  }

  async function handleShare() {
    const target = selectedFaction
    if (!target) return
    const url = Platform.OS === 'web' && typeof window !== 'undefined'
      ? `${window.location.origin}/campaigns/${id}/world/factions/${target.id}`
      : `${campaign?.name ?? 'Campaign'} • ${target.name}`
    try {
      await Share.share({ message: `Faction: ${target.name}\n${url}` })
    } catch (err) {
      Alert.alert('Share failed', (err as Error).message)
    }
  }

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.primary} />
      </View>
    )
  }

  if (!selectedFaction) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg, paddingHorizontal: SPACING.lg }]}>
        <Ionicons name="shield-outline" size={42} color={c.textFaint} />
        <Text style={[styles.emptyTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>No factions yet</Text>
        <Text style={[styles.emptySubtitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
          Create your first faction to start tracking alliances and enemies.
        </Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
          onPress={() => router.push(`/(app)/campaigns/${id}/world/factions/new`)}
        >
          <Ionicons name="add" size={16} color="#fff" />
          <Text style={[styles.addBtnText, { fontFamily: theme.fonts.btn.family }]}>Add Faction</Text>
        </TouchableOpacity>
      </View>
    )
  }

  const heroImage = selectedMeta?.image_url || generateFactionImageUrl(`${campaign?.name ?? 'campaign'}-${selectedFaction.name}`)
  const factionType = selectedMeta?.type || (selectedFaction.alignment ? 'Order' : 'Faction')
  const region = selectedMeta?.region || 'Unknown Region'
  const influence = selectedMeta?.influence || 'Moderate'

  const campaignTabs = [
    { key: 'overview', label: 'Overview', route: `/(app)/campaigns/${id}` },
    { key: 'sessions', label: 'Sessions', route: `/(app)/campaigns/${id}/sessions` },
    { key: 'locations', label: 'Locations', route: `/(app)/campaigns/${id}/world/locations` },
    { key: 'npcs', label: 'NPCs', route: `/(app)/campaigns/${id}/world/factions` },
    { key: 'items', label: 'Items', route: '/(app)/tools/reference' },
    { key: 'maps', label: 'Maps', route: `/(app)/campaigns/${id}/maps` },
    { key: 'handouts', label: 'Handouts', route: `/(app)/campaigns/${id}/notes` },
    { key: 'notes', label: 'Notes', route: `/(app)/campaigns/${id}/notes` },
    { key: 'settings', label: 'Settings', route: `/(app)/campaigns/${id}/edit` },
  ]

  return (
    <View style={[styles.flex, { backgroundColor: c.bg }]}>
      <ScrollView style={styles.flex} contentContainerStyle={[styles.container, { paddingTop: isDesktop ? 20 : 12 }]} showsVerticalScrollIndicator={false}>
        <View style={[styles.topRow, !isDesktop && styles.stack]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.crumb, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Campaigns {'>'} {campaign?.name ?? 'Campaign'}</Text>
            <Text style={[styles.pageTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Factions</Text>
            <Text style={[styles.pageSubtitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              Manage the factions, houses, and organizations that shape your world.
            </Text>
          </View>
          <View style={[styles.topActions, !isDesktop && styles.stack]}>
            <View style={[styles.searchWrap, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.surface }]}>
              <Ionicons name="search-outline" size={14} color={c.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search factions..."
                placeholderTextColor={c.textFaint}
                style={[styles.searchInput, { color: c.text, fontFamily: theme.fonts.body.family }]}
              />
            </View>
            <TouchableOpacity style={[styles.iconBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={handleShare}>
              <Ionicons name="share-social-outline" size={14} color={c.text} />
              <Text style={[styles.iconBtnText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.addBtn, { backgroundColor: c.primary, borderRadius: b.md }]} onPress={() => router.push(`/(app)/campaigns/${id}/world/factions/new`)}>
              <Ionicons name="add" size={16} color="#fff" />
              <Text style={[styles.addBtnText, { fontFamily: theme.fonts.btn.family }]}>Add Faction</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.navTabs, { borderColor: c.border }]}>
          {campaignTabs.map((tab) => (
            <TouchableOpacity key={tab.key} style={[styles.navTab, tab.key === 'npcs' && { borderBottomColor: c.primary }]} onPress={() => router.push(tab.route as never)}>
              <Text style={[styles.navTabText, { color: tab.key === 'npcs' ? c.primary : c.textMuted, fontFamily: theme.fonts.body.family }]}>{tab.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.layout, !isDesktop && styles.layoutMobile]}>
          <View style={[styles.leftCol, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
            <View style={styles.leftHeader}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>All Factions</Text>
              <Ionicons name="swap-vertical-outline" size={14} color={c.textMuted} />
            </View>
            <View style={styles.listWrap}>
              {filteredFactions.map((fac) => {
                const m = readFactionMeta(fac).meta
                const active = fac.id === selectedFaction.id
                const thumb = m.image_url || generateFactionImageUrl(`${fac.name}-thumb`, 320, 200)
                return (
                  <TouchableOpacity
                    key={fac.id}
                    style={[styles.factionCard, { borderColor: active ? c.primary : c.border, borderRadius: b.md, backgroundColor: c.bg }]}
                    onPress={() => setSelectedId(fac.id)}
                  >
                    <Image source={{ uri: thumb }} style={styles.factionThumb} />
                    <View style={styles.factionInfo}>
                      <Text style={[styles.factionName, { color: c.text, fontFamily: theme.fonts.heading.family }]} numberOfLines={1}>{fac.name}</Text>
                      <Text style={[styles.factionSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>{m.type || 'Faction'}</Text>
                      <Text style={[styles.factionSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>{m.region || 'Unknown Region'}</Text>
                    </View>
                    <View style={[styles.dot, { backgroundColor: active ? c.primary : c.textFaint }]} />
                  </TouchableOpacity>
                )
              })}
            </View>
            <TouchableOpacity style={[styles.leftAddBtn, { borderColor: c.primary + '66', borderRadius: b.md }]} onPress={() => router.push(`/(app)/campaigns/${id}/world/factions/new`)}>
              <Ionicons name="add" size={14} color={c.primary} />
              <Text style={[styles.leftAddText, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>Add Faction</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.centerCol, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
            <View style={styles.heroWrap}>
              <Image source={{ uri: heroImage }} style={styles.hero} />
              <View style={styles.heroActions}>
                <TouchableOpacity style={[styles.heroBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg + 'CC' }]} onPress={() => router.push(`/(app)/campaigns/${id}/world/factions/${selectedFaction.id}`)}>
                  <Ionicons name="pencil-outline" size={13} color={c.text} />
                  <Text style={[styles.heroBtnText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Edit Faction</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.heroFooter}>
                <Text style={[styles.heroName, { color: '#fff', fontFamily: theme.fonts.heading.family }]}>{selectedFaction.name}</Text>
                <View style={styles.heroMetaRow}>
                  <Text style={[styles.heroMeta, { color: '#E6E6E6', fontFamily: theme.fonts.body.family }]}>{factionType}</Text>
                  <Text style={[styles.heroMeta, { color: '#E6E6E6', fontFamily: theme.fonts.body.family }]}>• {region}</Text>
                </View>
              </View>
            </View>

            <View style={[styles.panelTabs, { borderColor: c.border }]}>
              {PANEL_TABS.map((tab) => {
                const active = tab.key === activePanelTab
                return (
                  <TouchableOpacity key={tab.key} style={[styles.panelTab, active && { borderBottomColor: c.primary }]} onPress={() => setActivePanelTab(tab.key)}>
                    <Text style={[styles.panelTabText, { color: active ? c.primary : c.textMuted, fontFamily: theme.fonts.body.family }]}>{tab.label}</Text>
                  </TouchableOpacity>
                )
              })}
            </View>

            {activePanelTab === 'overview' ? (
              <View style={[styles.contentGrid, !isDesktop && styles.layoutMobile]}>
                <View style={[styles.contentCard, { flex: 1, borderColor: c.border, borderRadius: b.md }]}>
                  <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>About</Text>
                  <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                    {selectedFaction.description?.trim() || 'No faction description yet.'}
                  </Text>
                  <View style={styles.kvList}>
                    <View style={styles.kvRow}><Text style={[styles.kvKey, { color: c.textMuted }]}>Type</Text><Text style={[styles.kvVal, { color: c.text }]}>{factionType}</Text></View>
                    <View style={styles.kvRow}><Text style={[styles.kvKey, { color: c.textMuted }]}>Alignment</Text><Text style={[styles.kvVal, { color: c.text }]}>{selectedFaction.alignment || 'Unaligned'}</Text></View>
                    <View style={styles.kvRow}><Text style={[styles.kvKey, { color: c.textMuted }]}>Influence</Text><Text style={[styles.kvVal, { color: valueLevelColor(influence, c) }]}>{influence}</Text></View>
                    <View style={styles.kvRow}><Text style={[styles.kvKey, { color: c.textMuted }]}>Territory</Text><Text style={[styles.kvVal, { color: c.text }]}>{region}</Text></View>
                  </View>
                </View>
                <View style={[styles.contentCard, { flex: 1, borderColor: c.border, borderRadius: b.md }]}>
                  <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Resources & Influence</Text>
                  {[
                    ['Military Strength', selectedMeta?.resources?.military || 'Moderate'],
                    ['Political Power', selectedMeta?.resources?.political || 'Moderate'],
                    ['Wealth', selectedMeta?.resources?.wealth || 'Moderate'],
                    ['Magic', selectedMeta?.resources?.magic || 'Moderate'],
                    ['Population Support', selectedMeta?.resources?.support || 'Moderate'],
                  ].map(([label, value]) => (
                    <View key={label} style={styles.resourceRow}>
                      <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>{label}</Text>
                      <Text style={[styles.contentText, { color: valueLevelColor(value, c), fontFamily: theme.fonts.body.family }]}>{value}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            {activePanelTab === 'goals' ? (
              <View style={[styles.contentCard, { borderColor: c.border, borderRadius: b.md }]}>
                <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Goals</Text>
                {(selectedMeta?.goals?.length ? selectedMeta.goals : ['No goals defined yet']).map((goal, idx) => (
                  <View key={`${goal}-${idx}`} style={styles.goalRow}>
                    <View style={[styles.bullet, { backgroundColor: c.primary }]} />
                    <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>{goal}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {activePanelTab === 'relationships' ? (
              <View style={[styles.contentCard, { borderColor: c.border, borderRadius: b.md }]}>
                <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Relationships</Text>
                {(selectedMeta?.relationships?.length ? selectedMeta.relationships : ['No relationships recorded']).map((item, idx) => (
                  <View key={`${item}-${idx}`} style={styles.goalRow}>
                    <Ionicons name="git-network-outline" size={14} color={c.textMuted} />
                    <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>{item}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {activePanelTab === 'members' ? (
              <View style={[styles.contentCard, { borderColor: c.border, borderRadius: b.md }]}>
                <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Members</Text>
                {factionMemberCharacters.length === 0 ? (
                  <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>No members assigned yet.</Text>
                ) : factionMemberCharacters.map((member) => (
                  <View key={member.id} style={styles.memberRow}>
                    <View style={[styles.memberAvatar, { borderColor: c.border, backgroundColor: c.primary + '22' }]}>
                      <Text style={[styles.memberAvatarText, { color: c.primary }]}>{member.name.slice(0, 2).toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.contentText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{member.name}</Text>
                      <Text style={[styles.memberSub, { color: c.textMuted }]}>{member.class || member.race || 'Member'}</Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            {activePanelTab === 'history' ? (
              <View style={[styles.contentCard, { borderColor: c.border, borderRadius: b.md }]}>
                <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>History</Text>
                <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  Add timeline entries in notes and sessions to track this faction’s evolution.
                </Text>
              </View>
            ) : null}

            {activePanelTab === 'notes' ? (
              <View style={[styles.contentCard, { borderColor: c.border, borderRadius: b.md }]}>
                <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Notes</Text>
                <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  {selectedNotes || 'No notes available yet.'}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={[styles.rightCol, !isDesktop && styles.rightColMobile]}>
            <View style={[styles.sideCard, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Faction Summary</Text>
              <View style={styles.summaryRow}><Text style={[styles.summaryKey, { color: c.textMuted }]}>Members</Text><Text style={[styles.summaryVal, { color: c.text }]}>{factionMembers.length}</Text></View>
              <View style={styles.summaryRow}><Text style={[styles.summaryKey, { color: c.textMuted }]}>Allies</Text><Text style={[styles.summaryVal, { color: c.text }]}>{selectedMeta?.allies ?? 0}</Text></View>
              <View style={styles.summaryRow}><Text style={[styles.summaryKey, { color: c.textMuted }]}>Enemies</Text><Text style={[styles.summaryVal, { color: c.text }]}>{selectedMeta?.enemies ?? 0}</Text></View>
              <View style={styles.summaryRow}><Text style={[styles.summaryKey, { color: c.textMuted }]}>Neutral</Text><Text style={[styles.summaryVal, { color: c.text }]}>{selectedMeta?.neutral ?? 0}</Text></View>
              <View style={styles.summaryRow}><Text style={[styles.summaryKey, { color: c.textMuted }]}>Influence</Text><Text style={[styles.summaryVal, { color: valueLevelColor(influence, c) }]}>{influence}</Text></View>
              <View style={styles.summaryRow}><Text style={[styles.summaryKey, { color: c.textMuted }]}>Added</Text><Text style={[styles.summaryVal, { color: c.text }]}>{new Date(selectedFaction.created_at).toLocaleDateString()}</Text></View>
              <View style={styles.summaryRow}><Text style={[styles.summaryKey, { color: c.textMuted }]}>Last Updated</Text><Text style={[styles.summaryVal, { color: c.text }]}>{new Date(selectedFaction.updated_at).toLocaleDateString()}</Text></View>
            </View>

            <View style={[styles.sideCard, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Key Members</Text>
              {factionMemberCharacters.length === 0 ? (
                <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>No members assigned yet.</Text>
              ) : factionMemberCharacters.slice(0, 4).map((member) => (
                <View key={member.id} style={styles.memberRow}>
                  <View style={[styles.memberAvatar, { borderColor: c.border, backgroundColor: c.primary + '22' }]}>
                    <Text style={[styles.memberAvatarText, { color: c.primary }]}>{member.name.slice(0, 2).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.contentText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{member.name}</Text>
                    <Text style={[styles.memberSub, { color: c.textMuted }]}>{member.class || member.race || 'Member'}</Text>
                  </View>
                </View>
              ))}
              <TouchableOpacity style={[styles.sideActionBtn, { borderColor: c.primary + '66', borderRadius: b.md }]} onPress={() => router.push(`/(app)/campaigns/${id}/world/factions/${selectedFaction.id}`)}>
                <Text style={[styles.sideActionText, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>Manage Members</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.sideCard, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <TouchableOpacity style={[styles.sideActionBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={() => router.push(`/(app)/campaigns/${id}/world/factions/${selectedFaction.id}`)}>
                <Ionicons name="create-outline" size={14} color={c.textMuted} />
                <Text style={[styles.sideActionText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Edit Faction</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.sideActionBtn, { borderColor: c.danger + '66', borderRadius: b.md }]} onPress={() => handleDelete(selectedFaction)}>
                <Ionicons name="trash-outline" size={14} color={c.danger} />
                <Text style={[styles.sideActionText, { color: c.danger, fontFamily: theme.fonts.btn.family }]}>Delete Faction</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxxl, gap: SPACING.md },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  stack: { flexDirection: 'column', alignItems: 'stretch' },
  crumb: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 },
  pageTitle: { fontSize: 42, fontWeight: '800' },
  pageSubtitle: { marginTop: 4, fontSize: 14, lineHeight: 20 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchWrap: { width: 280, borderWidth: 1, height: 40, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: { flex: 1, fontSize: 13 },
  iconBtn: { borderWidth: 1, height: 40, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  iconBtnText: { fontSize: 12, fontWeight: '700' },
  addBtn: { height: 40, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  addBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  navTabs: { borderBottomWidth: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 4, paddingBottom: 2 },
  navTab: { paddingHorizontal: 8, paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  navTabText: { fontSize: 13 },
  layout: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  layoutMobile: { flexDirection: 'column' },
  leftCol: { width: 320, borderWidth: 1, padding: SPACING.sm, gap: SPACING.sm },
  leftHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, paddingVertical: 2 },
  sectionTitle: { fontSize: 30, fontWeight: '800' },
  listWrap: { gap: 8 },
  factionCard: { borderWidth: 1, padding: 8, flexDirection: 'row', alignItems: 'center', gap: 10 },
  factionThumb: { width: 92, height: 72, borderRadius: 8, resizeMode: 'cover' },
  factionInfo: { flex: 1 },
  factionName: { fontSize: 15, fontWeight: '700' },
  factionSub: { fontSize: 12, marginTop: 2 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  leftAddBtn: { borderWidth: 1, height: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  leftAddText: { fontSize: 12, fontWeight: '700' },
  centerCol: { flex: 1, borderWidth: 1, padding: SPACING.sm, gap: SPACING.sm },
  heroWrap: { position: 'relative', overflow: 'hidden', borderRadius: 12 },
  hero: { width: '100%', height: 220, resizeMode: 'cover' },
  heroActions: { position: 'absolute', top: 10, right: 10, flexDirection: 'row', gap: 8 },
  heroBtn: { borderWidth: 1, height: 36, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  heroBtnText: { fontSize: 11, fontWeight: '700' },
  heroFooter: { position: 'absolute', left: 14, bottom: 14 },
  heroName: { fontSize: 38, fontWeight: '800' },
  heroMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroMeta: { fontSize: 13 },
  panelTabs: { borderBottomWidth: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
  panelTab: { paddingHorizontal: 8, paddingVertical: 8, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  panelTabText: { fontSize: 12 },
  contentGrid: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.sm },
  contentCard: { borderWidth: 1, padding: SPACING.sm, gap: 8 },
  contentTitle: { fontSize: 26, fontWeight: '800' },
  contentText: { fontSize: 13, lineHeight: 20 },
  kvList: { marginTop: 8, gap: 4 },
  kvRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kvKey: { fontSize: 12 },
  kvVal: { fontSize: 12, fontWeight: '600' },
  resourceRow: { minHeight: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  goalRow: { minHeight: 30, flexDirection: 'row', alignItems: 'center', gap: 8 },
  bullet: { width: 6, height: 6, borderRadius: 3 },
  rightCol: { width: 320, gap: SPACING.md },
  rightColMobile: { width: '100%' },
  sideCard: { borderWidth: 1, padding: SPACING.sm, gap: 8 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 24, gap: 8 },
  summaryKey: { fontSize: 12 },
  summaryVal: { fontSize: 12, fontWeight: '600', flex: 1, textAlign: 'right' },
  memberRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  memberAvatar: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  memberAvatarText: { fontSize: 11, fontWeight: '800' },
  memberSub: { fontSize: 11 },
  sideActionBtn: { borderWidth: 1, height: 38, marginTop: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  sideActionText: { fontSize: 12, fontWeight: '700' },
  emptyTitle: { marginTop: 10, fontSize: 34, fontWeight: '800' },
  emptySubtitle: { marginTop: 6, textAlign: 'center', fontSize: 13 },
})
