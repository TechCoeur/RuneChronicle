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
  View,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCampaign, useDeleteLoreEntry, useLoreEntries, useUpdateLoreEntry } from '@runechronicle/api'
import type { LoreEntry } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

type SortBy = 'recent' | 'title'
type ViewMode = 'list' | 'compact'

function formatDate(input?: string): string {
  if (!input) return 'Unknown date'
  return new Date(input).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function loreImage(seed: string, width = 360, height = 220): string {
  return `https://picsum.photos/seed/${encodeURIComponent(`lore-${seed}`)}/${width}/${height}`
}

export default function LoreListScreen() {
  const params = useLocalSearchParams<{ id: string | string[] }>()
  const campaignId = (Array.isArray(params.id) ? params.id[0] : params.id) ?? ''
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { data: campaign } = useCampaign(campaignId)
  const { data: entries = [], isLoading } = useLoreEntries(campaignId)
  const deleteLoreEntry = useDeleteLoreEntry()
  const updateLoreEntry = useUpdateLoreEntry()

  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy] = useState<SortBy>('recent')
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [starred, setStarred] = useState<Record<string, boolean>>({})

  const categories = useMemo(() => {
    const counts: Record<string, number> = { all: entries.length }
    entries.forEach((entry) => {
      const key = (entry.category || 'Uncategorized').trim()
      counts[key] = (counts[key] || 0) + 1
    })
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => (a.name === 'all' ? -1 : b.name === 'all' ? 1 : a.name.localeCompare(b.name)))
  }, [entries])

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = [...entries]

    if (selectedCategory !== 'all') {
      list = list.filter((entry) => (entry.category || 'Uncategorized').trim() === selectedCategory)
    }

    if (q) {
      list = list.filter((entry) =>
        [entry.title, entry.category || '', entry.content || ''].join(' ').toLowerCase().includes(q)
      )
    }

    if (sortBy === 'title') {
      list.sort((a, b) => a.title.localeCompare(b.title))
    } else {
      list.sort((a, b) => new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime())
    }

    return list
  }, [entries, search, selectedCategory, sortBy])

  const summary = useMemo(() => {
    const playerVisible = entries.filter((entry) => entry.is_revealed).length
    const dmOnly = entries.length - playerVisible
    const lastAdded = entries
      .slice()
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]
    return {
      total: entries.length,
      categories: categories.filter((cat) => cat.name !== 'all').length,
      playerVisible,
      dmOnly,
      lastAdded: lastAdded?.created_at ? formatDate(lastAdded.created_at) : '—',
      recent: entries
        .slice()
        .sort((a, b) => new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime())
        .slice(0, 4),
    }
  }, [entries, categories])

  async function toggleVisibility(entry: LoreEntry) {
    try {
      await updateLoreEntry.mutateAsync({
        id: entry.id,
        input: { is_revealed: !entry.is_revealed },
      })
    } catch (err) {
      Alert.alert('Unable to update entry', (err as Error).message)
    }
  }

  function handleDelete(entry: LoreEntry) {
    const runDelete = async () => {
      try {
        await deleteLoreEntry.mutateAsync({ id: entry.id, campaignId })
      } catch (err) {
        Alert.alert('Unable to delete entry', (err as Error).message)
      }
    }

    const message = `Delete "${entry.title}"? This cannot be undone.`
    if (Platform.OS === 'web') {
      const browserApi = globalThis as typeof globalThis & { confirm?: (msg: string) => boolean }
      const confirmDelete = browserApi.confirm ? browserApi.confirm(message) : true
      if (confirmDelete) void runDelete()
      return
    }

    Alert.alert('Delete Lore Entry', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void runDelete() },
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
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      <ScrollView style={styles.fill} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.crumb, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              Campaigns {'>'} {campaign?.name ?? 'Campaign'}
            </Text>
            <View style={styles.titleRow}>
              <Text style={[styles.pageTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Lore</Text>
              <Ionicons name="book-outline" size={18} color={c.textMuted} />
            </View>
            <Text style={[styles.subtitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              Discover the history, legends, and knowledge of your world.
            </Text>
          </View>
          <View style={styles.actions}>
            <View style={[styles.searchWrap, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.surface }]}>
              <Ionicons name="search-outline" size={14} color={c.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search lore..."
                placeholderTextColor={c.textFaint}
                style={[styles.searchInput, { color: c.text, fontFamily: theme.fonts.body.family }]}
              />
            </View>
            <TouchableOpacity
              style={[styles.iconBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.surface }]}
              onPress={() => setSortBy((prev) => (prev === 'recent' ? 'title' : 'recent'))}
            >
              <Ionicons name="funnel-outline" size={14} color={c.text} />
              <Text style={[styles.iconBtnText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>
                {sortBy === 'recent' ? 'Recent' : 'A–Z'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
              onPress={() => router.push(`/(app)/campaigns/${campaignId}/world/lore/new`)}
            >
              <Ionicons name="add" size={15} color="#fff" />
              <Text style={[styles.addBtnText, { fontFamily: theme.fonts.btn.family }]}>Add Lore Entry</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.layout}>
          <View style={[styles.leftCol, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Lore Categories</Text>
              <Ionicons name="add" size={16} color={c.textMuted} />
            </View>
            {categories.map((cat) => {
              const active = selectedCategory === cat.name
              return (
                <TouchableOpacity
                  key={cat.name}
                  style={[
                    styles.categoryRow,
                    {
                      borderRadius: b.md,
                      backgroundColor: active ? c.primary + '33' : 'transparent',
                    },
                  ]}
                  onPress={() => setSelectedCategory(cat.name)}
                >
                  <Text style={[styles.categoryText, { color: active ? c.text : c.textMuted, fontFamily: theme.fonts.body.family }]}>
                    {cat.name === 'all' ? 'All Lore' : cat.name}
                  </Text>
                  <Text style={[styles.categoryCount, { color: active ? c.text : c.textMuted }]}>{cat.count}</Text>
                </TouchableOpacity>
              )
            })}
            <TouchableOpacity style={[styles.manageBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={() => setSelectedCategory('all')}>
              <Ionicons name="settings-outline" size={14} color={c.textMuted} />
              <Text style={[styles.manageText, { color: c.textMuted, fontFamily: theme.fonts.btn.family }]}>Manage Categories</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.centerCol, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Lore Entries</Text>
              <View style={styles.centerActions}>
                <TouchableOpacity
                  style={[styles.iconOnly, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]}
                  onPress={() => setViewMode('list')}
                >
                  <Ionicons name="list" size={14} color={viewMode === 'list' ? c.primary : c.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.iconOnly, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]}
                  onPress={() => setViewMode('compact')}
                >
                  <Ionicons name="grid-outline" size={14} color={viewMode === 'compact' ? c.primary : c.textMuted} />
                </TouchableOpacity>
              </View>
            </View>

            {filteredEntries.length === 0 ? (
              <View style={styles.emptyWrap}>
                <Ionicons name="library-outline" size={42} color={c.textFaint} />
                <Text style={[styles.emptyTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>No lore entries found</Text>
                <Text style={[styles.emptySub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  Try another search/category or add a new lore entry.
                </Text>
              </View>
            ) : (
              filteredEntries.map((entry) => (
                <TouchableOpacity
                  key={entry.id}
                  style={[styles.entryCard, { borderColor: c.border }]}
                  onPress={() => router.push(`/(app)/campaigns/${campaignId}/world/lore/${entry.id}`)}
                >
                  <Image source={{ uri: loreImage(entry.title, viewMode === 'compact' ? 170 : 280, 170) }} style={[styles.entryImage, viewMode === 'compact' && styles.entryImageCompact]} />
                  <View style={styles.entryBody}>
                    <View style={styles.entryTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.entryTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]} numberOfLines={1}>
                          {entry.title}
                        </Text>
                        <View style={styles.badgeRow}>
                          <View style={[styles.pill, { borderColor: c.primary + '66', backgroundColor: c.primary + '1f', borderRadius: b.full }]}>
                            <Text style={[styles.pillText, { color: c.primary }]}>{entry.category || 'Lore'}</Text>
                          </View>
                        </View>
                      </View>
                      <View style={styles.entryActions}>
                        <TouchableOpacity onPress={() => setStarred((prev) => ({ ...prev, [entry.id]: !prev[entry.id] }))}>
                          <Ionicons name={starred[entry.id] ? 'bookmark' : 'bookmark-outline'} size={16} color={starred[entry.id] ? c.primary : c.textMuted} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => toggleVisibility(entry)}>
                          <Ionicons name={entry.is_revealed ? 'lock-open-outline' : 'lock-closed-outline'} size={16} color={entry.is_revealed ? c.success : c.textMuted} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => router.push(`/(app)/campaigns/${campaignId}/world/lore/${entry.id}?edit=1`)}>
                          <Ionicons name="create-outline" size={16} color={c.textMuted} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleDelete(entry)}>
                          <Ionicons name="trash-outline" size={16} color={c.danger} />
                        </TouchableOpacity>
                      </View>
                    </View>

                    <Text style={[styles.entryContent, { color: c.textMuted, fontFamily: theme.fonts.body.family }]} numberOfLines={2}>
                      {entry.content || 'No content yet.'}
                    </Text>

                    <View style={styles.metaRow}>
                      <View style={styles.metaInline}>
                        <Ionicons name="time-outline" size={12} color={c.textMuted} />
                        <Text style={[styles.metaText, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                          {formatDate(entry.updated_at || entry.created_at)}
                        </Text>
                      </View>
                      <View style={styles.metaInline}>
                        <Ionicons name={entry.is_revealed ? 'eye-outline' : 'eye-off-outline'} size={12} color={entry.is_revealed ? c.success : c.textMuted} />
                        <Text style={[styles.metaText, { color: entry.is_revealed ? c.success : c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                          {entry.is_revealed ? 'Visible to Players' : 'DM Only'}
                        </Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>

          <View style={[styles.rightCol, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
            <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Lore Summary</Text>
            <View style={styles.summaryBlock}>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Total Entries</Text>
                <Text style={[styles.summaryValue, { color: c.text }]}>{summary.total}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Categories</Text>
                <Text style={[styles.summaryValue, { color: c.text }]}>{summary.categories}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Player Visible</Text>
                <Text style={[styles.summaryValue, { color: c.success }]}>{summary.playerVisible}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>DM Only</Text>
                <Text style={[styles.summaryValue, { color: c.text }]}>{summary.dmOnly}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Last Added</Text>
                <Text style={[styles.summaryValue, { color: c.text }]}>{summary.lastAdded}</Text>
              </View>
            </View>

            <View style={[styles.recentWrap, { borderColor: c.border, borderRadius: b.md }]}>
              <Text style={[styles.recentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Recently Added</Text>
              {summary.recent.map((entry) => (
                <TouchableOpacity key={entry.id} style={[styles.recentRow, { borderBottomColor: c.border + '88' }]} onPress={() => router.push(`/(app)/campaigns/${campaignId}/world/lore/${entry.id}`)}>
                  <Ionicons name="document-text-outline" size={14} color={c.textMuted} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.recentName, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>{entry.title}</Text>
                  </View>
                  <Text style={[styles.recentDate, { color: c.textMuted }]}>{formatDate(entry.updated_at || entry.created_at)}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity onPress={() => setSelectedCategory('all')}>
                <Text style={[styles.viewAll, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>View All Lore Entries →</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: SPACING.lg, gap: SPACING.md },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md, flexWrap: 'wrap' },
  crumb: { fontSize: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  pageTitle: { fontSize: 42, fontWeight: '800' },
  subtitle: { fontSize: 15, marginTop: 4 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  searchWrap: { width: 260, minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, paddingHorizontal: 12 },
  searchInput: { flex: 1, fontSize: 14, paddingVertical: 0 },
  iconBtn: { minHeight: 42, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 6 },
  iconBtnText: { fontSize: 12, fontWeight: '700' },
  addBtn: { minHeight: 42, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  addBtnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  layout: { flexDirection: 'row', gap: SPACING.md, alignItems: 'flex-start', flexWrap: 'wrap' },
  leftCol: { width: 280, borderWidth: 1, padding: SPACING.md, gap: 8 },
  centerCol: { minWidth: 420, flex: 1, borderWidth: 1, padding: SPACING.md, gap: 10 },
  rightCol: { width: 320, borderWidth: 1, padding: SPACING.md, gap: 10 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  sectionTitle: { fontSize: 32, fontWeight: '800' },
  categoryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, paddingVertical: 10 },
  categoryText: { fontSize: 14, fontWeight: '600' },
  categoryCount: { fontSize: 13, fontWeight: '700' },
  manageBtn: { marginTop: 8, borderWidth: 1, minHeight: 38, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  manageText: { fontSize: 12, fontWeight: '700' },
  centerActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconOnly: { width: 34, height: 34, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  entryCard: { borderBottomWidth: 1, paddingBottom: 10, marginBottom: 6, flexDirection: 'row', gap: 12 },
  entryImage: { width: 170, height: 112, borderRadius: 10 },
  entryImageCompact: { width: 120, height: 90 },
  entryBody: { flex: 1, gap: 6 },
  entryTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  entryTitle: { fontSize: 28, fontWeight: '800' },
  badgeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  pill: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 2 },
  pillText: { fontSize: 11, fontWeight: '700' },
  entryActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  entryContent: { fontSize: 15, lineHeight: 21 },
  metaRow: { marginTop: 3, flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  metaInline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, fontWeight: '600' },
  emptyWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 30, gap: 7 },
  emptyTitle: { fontSize: 24, fontWeight: '800' },
  emptySub: { fontSize: 13 },
  summaryBlock: { gap: 8 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  summaryLabel: { fontSize: 13 },
  summaryValue: { fontSize: 13, fontWeight: '700' },
  recentWrap: { borderWidth: 1, padding: 10, marginTop: 4 },
  recentTitle: { fontSize: 21, fontWeight: '800', marginBottom: 8 },
  recentRow: { minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 1, paddingVertical: 6 },
  recentName: { fontSize: 13, fontWeight: '600' },
  recentDate: { fontSize: 11, fontWeight: '500' },
  viewAll: { fontSize: 12, fontWeight: '700', marginTop: 8 },
})
