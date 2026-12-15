import { useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useDeleteCharacter, useMyCharacters } from '@runechronicle/api'
import type { CharacterWithPlayer } from '@runechronicle/types'
import { useAuthContext } from '@/components/AuthProvider'
import { SPACING } from '@/constants/designTokens'
import { useTheme } from '@/hooks/useTheme'
import { generateCharacterAvatarUrl } from '@/utils/avatar'

type TabKey = 'mine' | 'shared' | 'archived'
type SortKey = 'recent' | 'name' | 'level'
type TypeFilter = 'all' | 'pc' | 'npc'

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: 'mine', label: 'My Characters' },
  { key: 'shared', label: 'Shared With Me' },
  { key: 'archived', label: 'Archived' },
]

function lastPlayedText(updatedAt: string): string {
  const diffMs = Date.now() - new Date(updatedAt).getTime()
  const days = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)))
  if (days <= 0) return 'Today'
  if (days === 1) return '1 day ago'
  return `${days} days ago`
}

function openCharacterCreate() {
  router.push('/(app)/characters/new')
}

export default function CharactersScreen() {
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { session } = useAuthContext()
  const userId = session?.user?.id ?? null

  const isDesktop = Platform.OS === 'web' && width >= 1100
  const { data: characters = [], isLoading } = useMyCharacters()
  const deleteCharacter = useDeleteCharacter()

  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState<TabKey>('mine')
  const [sortBy, setSortBy] = useState<SortKey>('recent')
  const [filterByType, setFilterByType] = useState<TypeFilter>('all')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = [...characters]

    if (activeTab === 'archived') {
      list = list.filter((item) => !item.is_alive)
    } else {
      list = list.filter((item) => item.is_alive)
      if (activeTab === 'mine' && userId) {
        list = list.filter((item) => item.created_by === userId || item.player_id === userId)
      }
      if (activeTab === 'shared' && userId) {
        list = list.filter((item) => item.created_by !== userId && item.player_id === userId)
      }
    }

    if (filterByType !== 'all') {
      list = list.filter((item) => item.type === filterByType)
    }

    if (q) {
      list = list.filter((item) =>
        [item.name, item.class || '', item.race || '', item.background || '']
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
    }

    if (sortBy === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name))
    } else if (sortBy === 'level') {
      list.sort((a, b) => b.level - a.level)
    } else {
      list.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    }

    return list
  }, [characters, search, activeTab, sortBy, filterByType, userId])

  const stats = useMemo(() => {
    const source = filtered.length > 0 ? filtered : characters
    const total = source.length
    const avgLevel = total > 0 ? source.reduce((acc, cItem) => acc + (cItem.level || 1), 0) / total : 0
    const classCount = new Map<string, number>()
    source.forEach((item) => {
      const key = item.class?.trim() || 'Unassigned'
      classCount.set(key, (classCount.get(key) ?? 0) + 1)
    })
    const favoriteClass = [...classCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'
    const estimatedPlaytimeHours = source.reduce((acc, item) => acc + Math.max(1, item.level * 2), 0)
    return {
      total,
      avgLevel: avgLevel.toFixed(1),
      favoriteClass,
      playtime: `${estimatedPlaytimeHours}h`,
    }
  }, [filtered, characters])

  function handleCycleTypeFilter() {
    setFilterByType((prev) => (prev === 'all' ? 'pc' : prev === 'pc' ? 'npc' : 'all'))
  }

  function handleCycleSort() {
    setSortBy((prev) => (prev === 'recent' ? 'name' : prev === 'name' ? 'level' : 'recent'))
  }

  function handleDelete(item: CharacterWithPlayer) {
    const runDelete = async () => {
      try {
        await deleteCharacter.mutateAsync({ id: item.id, campaignId: item.campaign_id })
      } catch (err) {
        Alert.alert('Unable to delete character', (err as Error).message)
      }
    }

    const message = `Delete "${item.name}"? This cannot be undone.`
    if (Platform.OS === 'web') {
      const browserApi = globalThis as typeof globalThis & { confirm?: (msg: string) => boolean }
      const confirmed = browserApi.confirm ? browserApi.confirm(message) : true
      if (confirmed) void runDelete()
      return
    }

    Alert.alert('Delete Character', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void runDelete() },
    ])
  }

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.accent} />
      </View>
    )
  }

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      <ScrollView style={styles.fill} contentContainerStyle={[styles.container, { paddingTop: insets.top + SPACING.sm }]} showsVerticalScrollIndicator={false}>
        <View style={[styles.topBar, !isDesktop && styles.topBarStack]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.crumb, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              Characters {'>'} My Characters
            </Text>
            <Text style={[styles.pageTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>My Characters</Text>
            <Text style={[styles.pageSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              View and manage all characters you've created.
            </Text>
          </View>
          <View style={styles.topActions}>
            <View style={[styles.searchWrap, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.surface }]}>
              <Ionicons name="search-outline" size={14} color={c.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search my characters..."
                placeholderTextColor={c.textFaint}
                style={[styles.searchInput, { color: c.text, fontFamily: theme.fonts.body.family }]}
              />
            </View>
            <TouchableOpacity style={[styles.ghostBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={handleCycleTypeFilter}>
              <Ionicons name="funnel-outline" size={14} color={c.text} />
              <Text style={[styles.ghostBtnText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>
                Filter: {filterByType.toUpperCase()}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.ghostBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={handleCycleSort}>
              <Ionicons name="swap-vertical-outline" size={14} color={c.text} />
              <Text style={[styles.ghostBtnText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>
                Sort: {sortBy}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.primaryBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
              onPress={openCharacterCreate}
            >
              <Ionicons name="add" size={15} color="#fff" />
              <Text style={[styles.primaryBtnText, { fontFamily: theme.fonts.btn.family }]}>Create Character</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tabsRow}>
          {TABS.map((tab) => {
            const active = tab.key === activeTab
            return (
              <TouchableOpacity key={tab.key} style={[styles.tabBtn, active && { borderBottomColor: c.primary }]} onPress={() => setActiveTab(tab.key)}>
                <Text style={[styles.tabText, { color: active ? c.accent : c.textMuted, fontFamily: theme.fonts.body.family }]}>{tab.label}</Text>
              </TouchableOpacity>
            )
          })}
        </View>

        <View style={[styles.metricsRow, !isDesktop && styles.metricsStack]}>
          <View style={[styles.metricCard, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
            <Ionicons name="person-outline" size={24} color={c.accent} />
            <View>
              <Text style={[styles.metricValue, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{stats.total}</Text>
              <Text style={[styles.metricLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Total Characters</Text>
            </View>
          </View>
          <View style={[styles.metricCard, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
            <Ionicons name="stats-chart-outline" size={24} color={c.accent} />
            <View>
              <Text style={[styles.metricValue, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{stats.avgLevel}</Text>
              <Text style={[styles.metricLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Average Level</Text>
            </View>
          </View>
          <View style={[styles.metricCard, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
            <Ionicons name="star-outline" size={24} color={c.goldMid} />
            <View>
              <Text style={[styles.metricValue, { color: c.text, fontFamily: theme.fonts.heading.family }]} numberOfLines={1}>{stats.favoriteClass}</Text>
              <Text style={[styles.metricLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Favorite Class</Text>
            </View>
          </View>
          <View style={[styles.metricCard, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
            <Ionicons name="book-outline" size={24} color={c.accent} />
            <View>
              <Text style={[styles.metricValue, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{stats.playtime}</Text>
              <Text style={[styles.metricLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Total Playtime</Text>
            </View>
          </View>
        </View>

        <View style={[styles.table, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
          <View style={[styles.tableHeader, { borderBottomColor: c.border }]}>
            <Text style={[styles.colCharacter, styles.headerTxt, { color: c.text }]}>Character</Text>
            {isDesktop ? (
              <>
                <Text style={[styles.colClass, styles.headerTxt, { color: c.text }]}>Class & Level</Text>
                <Text style={[styles.colRace, styles.headerTxt, { color: c.text }]}>Race</Text>
                <Text style={[styles.colBackground, styles.headerTxt, { color: c.text }]}>Background</Text>
                <Text style={[styles.colStatus, styles.headerTxt, { color: c.text }]}>Status</Text>
                <Text style={[styles.colLastPlayed, styles.headerTxt, { color: c.text }]}>Last Played</Text>
              </>
            ) : null}
            <Text style={[styles.colActions, styles.headerTxt, { color: c.text }]}>Actions</Text>
          </View>

          {filtered.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Ionicons name="people-outline" size={44} color={c.textFaint} />
              <Text style={[styles.emptyTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>No characters found</Text>
              <Text style={[styles.emptySub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                Create a character to get started.
              </Text>
              <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: c.primary, borderRadius: b.md }]} onPress={openCharacterCreate}>
                <Ionicons name="add" size={15} color="#fff" />
                <Text style={[styles.primaryBtnText, { fontFamily: theme.fonts.btn.family }]}>Create Character</Text>
              </TouchableOpacity>
            </View>
          ) : (
            filtered.map((item) => {
              const avatar = item.image_url || generateCharacterAvatarUrl({
                name: item.name,
                race: item.race || undefined,
                class: item.class || undefined,
                level: item.level || 1,
              })
              const statusColor = item.is_alive ? c.success : c.warning
              return (
                <TouchableOpacity
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Open character ${item.name}`}
                  style={[styles.tableRow, { borderBottomColor: c.border + '66' }]}
                  onPress={() => router.push(`/(app)/characters/${item.id}`)}
                >
                  <View style={styles.colCharacter}>
                    <Image source={{ uri: avatar }} style={styles.avatar} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.charName, { color: c.accent, fontFamily: theme.fonts.heading.family }]} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={[styles.charSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                        {item.description || item.class || (item.type === 'npc' ? 'NPC' : 'Adventurer')}
                      </Text>
                    </View>
                  </View>

                  {isDesktop ? (
                    <>
                      <View style={styles.colClass}>
                        <Text style={[styles.cellMain, { color: c.text }]} numberOfLines={1}>{item.class || 'Unassigned'}</Text>
                        <Text style={[styles.cellSub, { color: c.textMuted }]}>Level {item.level || 1}</Text>
                      </View>
                      <Text style={[styles.colRace, styles.cellMain, { color: c.text }]} numberOfLines={1}>{item.race || 'Unknown'}</Text>
                      <Text style={[styles.colBackground, styles.cellMain, { color: c.text }]} numberOfLines={1}>{item.background || '—'}</Text>
                      <View style={styles.colStatus}>
                        <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                        <Text style={[styles.cellMain, { color: statusColor }]}>{item.is_alive ? 'Active' : 'Archived'}</Text>
                      </View>
                      <View style={styles.colLastPlayed}>
                        <Text style={[styles.cellMain, { color: c.text }]}>{new Date(item.updated_at).toLocaleDateString()}</Text>
                        <Text style={[styles.cellSub, { color: c.textMuted }]}>{lastPlayedText(item.updated_at)}</Text>
                      </View>
                    </>
                  ) : null}

                  <View style={styles.colActions}>
                    <TouchableOpacity style={[styles.actionBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={() => router.push(`/(app)/characters/${item.id}`)}>
                      <Ionicons name="eye-outline" size={13} color={c.textMuted} />
                      <Text style={[styles.actionText, { color: c.textMuted }]}>View</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.iconAction, { borderColor: c.border, borderRadius: b.md }]} onPress={() => router.push(`/(app)/characters/${item.id}/edit`)}>
                      <Ionicons name="create-outline" size={14} color={c.textMuted} />
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.iconAction, { borderColor: c.danger + '88', borderRadius: b.md }]} onPress={() => handleDelete(item)}>
                      <Ionicons name="trash-outline" size={14} color={c.danger} />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              )
            })
          )}
        </View>
      </ScrollView>

      {!isDesktop ? (
        <TouchableOpacity style={[styles.fab, { backgroundColor: c.primary, borderRadius: b.full }]} onPress={openCharacterCreate}>
          <Ionicons name="add" size={26} color="#fff" />
        </TouchableOpacity>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl, gap: SPACING.md },
  topBar: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  topBarStack: { flexDirection: 'column' },
  crumb: { fontSize: 12 },
  pageTitle: { fontSize: 44, fontWeight: '900' },
  pageSub: { fontSize: 16, marginTop: 2 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  searchWrap: { minHeight: 42, width: 270, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 },
  searchInput: { flex: 1, fontSize: 14, paddingVertical: 0 },
  ghostBtn: { minHeight: 42, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 6 },
  ghostBtnText: { fontSize: 12, fontWeight: '700' },
  primaryBtn: { minHeight: 42, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  primaryBtnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  tabsRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255,255,255,0.08)', paddingBottom: 4 },
  tabBtn: { paddingVertical: 9, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabText: { fontSize: 16, fontWeight: '700' },
  metricsRow: { flexDirection: 'row', gap: SPACING.md, flexWrap: 'wrap' },
  metricsStack: { flexDirection: 'column' },
  metricCard: { minHeight: 94, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 220, flex: 1 },
  metricValue: { fontSize: 24, fontWeight: '900', lineHeight: 28 },
  metricLabel: { fontSize: 13 },
  table: { borderWidth: 1, overflow: 'hidden' },
  tableHeader: { minHeight: 48, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8 },
  headerTxt: { fontSize: 14, fontWeight: '800' },
  tableRow: { minHeight: 82, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8 },
  colCharacter: { flex: 2.4, flexDirection: 'row', alignItems: 'center', gap: 10 },
  colClass: { flex: 1.2 },
  colRace: { flex: 0.9 },
  colBackground: { flex: 1.1 },
  colStatus: { flex: 0.8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  colLastPlayed: { flex: 1 },
  colActions: { width: 165, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 6 },
  avatar: { width: 48, height: 48, borderRadius: 24 },
  charName: { fontSize: 20, fontWeight: '900' },
  charSub: { fontSize: 13 },
  cellMain: { fontSize: 16, fontWeight: '700' },
  cellSub: { fontSize: 12, marginTop: 2 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  actionBtn: { minHeight: 34, borderWidth: 1, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { fontSize: 12, fontWeight: '700' },
  iconAction: { width: 34, height: 34, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  emptyWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 34, gap: 8 },
  emptyTitle: { fontSize: 28, fontWeight: '900' },
  emptySub: { fontSize: 14 },
  fab: { position: 'absolute', right: SPACING.lg, bottom: SPACING.xl + 46, width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
})
