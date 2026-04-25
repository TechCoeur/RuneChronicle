import { useState, useMemo } from 'react'
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, TextInput, ActivityIndicator,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useCampaigns, useNotes } from '@runechronicle/api'
import type { CampaignWithDM, CampaignNote } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

const PRESET_TAGS = ['npc', 'location', 'quest', 'session', 'item', 'lore']

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function NoteCard({ note, onPress }: { note: CampaignNote; onPress: () => void }) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const typeIcon: React.ComponentProps<typeof Ionicons>['name'] =
    note.tags.includes('npc')      ? 'person-outline' :
    note.tags.includes('location') ? 'location-outline' :
    note.tags.includes('item')     ? 'cube-outline' :
    note.tags.includes('quest')    ? 'flag-outline' :
    'document-text-outline'

  return (
    <TouchableOpacity
      style={[styles.noteCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.noteCardHeader}>
        <View style={styles.noteTitleRow}>
          <View style={[styles.noteTypeIcon, { backgroundColor: c.primary + '22' }]}>
            <Ionicons name={typeIcon} size={12} color={c.primary} />
          </View>
          <Text style={[styles.noteTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]} numberOfLines={1}>
            {note.title}
          </Text>
        </View>
        <View style={styles.noteMeta}>
          {note.is_shared && <Ionicons name="star" size={14} color="#F59E0B" style={{ marginRight: 4 }} />}
          <Text style={[styles.noteDate, { color: c.textFaint }]}>{timeAgo(note.updated_at)}</Text>
        </View>
      </View>

      {note.tags.length > 0 && (
        <View style={styles.tagRow}>
          {note.tags.slice(0, 4).map((tag) => (
            <View key={tag} style={[styles.tag, { backgroundColor: c.primary + '18' }]}>
              <Text style={[styles.tagText, { color: c.primary }]}>#{tag}</Text>
            </View>
          ))}
        </View>
      )}

      {note.content ? (
        <Text style={[styles.notePreview, { color: c.textMuted, fontFamily: theme.fonts.body.family }]} numberOfLines={2}>
          {note.content}
        </Text>
      ) : null}
    </TouchableOpacity>
  )
}

export default function NotesScreen() {
  const insets = useSafeAreaInsets()
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const { data: campaigns } = useCampaigns()
  const activeCampaign = (campaigns ?? []).find((cp: CampaignWithDM) => cp.status === 'active')
    ?? (campaigns ?? [])[0]
    ?? null

  const { data: notes, isLoading } = useNotes(activeCampaign?.id ?? '')

  const [search, setSearch] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [activeTag, setActiveTag] = useState<string | null>(null)

  const allTags = useMemo(() => {
    const set = new Set<string>()
    ;(notes ?? []).forEach((n: CampaignNote) => n.tags.forEach((t) => set.add(t)))
    return Array.from(set)
  }, [notes])

  const displayTags = allTags.length > 0 ? allTags : PRESET_TAGS

  const filtered = useMemo(() => {
    let list = (notes ?? []) as CampaignNote[]
    if (activeTag) list = list.filter((n) => n.tags.includes(activeTag))
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((n) => n.title.toLowerCase().includes(q) || (n.content ?? '').toLowerCase().includes(q))
    }
    return [...list].sort((a, b) => b.updated_at.localeCompare(a.updated_at))
  }, [notes, activeTag, search])

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      {/* ── Screen header ── */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.sm, backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
        <Text style={[styles.screenTitle, { color: c.text, fontFamily: theme.fonts.caption.family }]}>
          NOTES / JOURNAL
        </Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={() => setShowSearch((v) => !v)}
          >
            <Ionicons name={showSearch ? 'search' : 'search-outline'} size={22} color={showSearch ? c.primary : c.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={() => {
              setActiveTag(null)
              setSearch('')
              setShowSearch((v) => !v)
            }}
          >
            <Ionicons name="filter-outline" size={22} color={c.textMuted} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Page title + search + tag pills ── */}
      <View style={[styles.titleBar, { backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
        <Text style={[styles.pageTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
          Notes
        </Text>

        {showSearch && (
          <View style={[styles.searchBar, { backgroundColor: c.bg, borderColor: c.border }]}>
            <Ionicons name="search-outline" size={16} color={c.textMuted} />
            <TextInput
              style={[styles.searchInput, { color: c.text, fontFamily: theme.fonts.body.family }]}
              placeholder="Search notes..."
              placeholderTextColor={c.textFaint}
              value={search}
              onChangeText={setSearch}
              autoFocus
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={16} color={c.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Campaign selector hint */}
        {activeCampaign && (
          <TouchableOpacity
            style={styles.campaignHint}
            onPress={() => router.push(`/(app)/campaigns/${activeCampaign.id}`)}
          >
            <Ionicons name="book-outline" size={12} color={c.textFaint} />
            <Text style={[styles.campaignHintText, { color: c.textFaint }]}>{activeCampaign.name}</Text>
            <Ionicons name="chevron-down" size={12} color={c.textFaint} />
          </TouchableOpacity>
        )}

        {/* Tag filter pills */}
        <View style={styles.tagFilterRow}>
          <TouchableOpacity
            style={[styles.tagPill, { backgroundColor: activeTag === null ? c.primary + '22' : 'transparent', borderColor: activeTag === null ? c.primary : c.border + '66', borderRadius: b.full }]}
            onPress={() => setActiveTag(null)}
          >
            <Text style={[styles.tagPillText, { color: activeTag === null ? c.primary : c.textMuted, fontFamily: theme.fonts.caption.family, fontWeight: activeTag === null ? '700' : '400' }]}>
              All
            </Text>
          </TouchableOpacity>
          {displayTags.slice(0, 5).map((tag) => (
            <TouchableOpacity
              key={tag}
              style={[styles.tagPill, { backgroundColor: activeTag === tag ? c.primary + '22' : 'transparent', borderColor: activeTag === tag ? c.primary : c.border + '66', borderRadius: b.full }]}
              onPress={() => setActiveTag(activeTag === tag ? null : tag)}
            >
              <Text style={[styles.tagPillText, { color: activeTag === tag ? c.primary : c.textMuted, fontFamily: theme.fonts.caption.family, fontWeight: activeTag === tag ? '700' : '400' }]}>
                #{tag}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* ── Notes list ── */}
      {!activeCampaign ? (
        <View style={styles.empty}>
          <Ionicons name="book-outline" size={48} color={c.textFaint} />
          <Text style={[styles.emptyTitle, { color: c.textMuted }]}>No Campaign Selected</Text>
          <Text style={[styles.emptySub, { color: c.textFaint }]}>Create or join a campaign to start taking notes.</Text>
          <TouchableOpacity
            style={[styles.emptyBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
            onPress={() => router.push('/(app)/campaigns/new')}
          >
            <Text style={[styles.emptyBtnText, { color: '#fff' }]}>Create Campaign</Text>
          </TouchableOpacity>
        </View>
      ) : isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={c.primary} size="large" />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <NoteCard
              note={item}
              onPress={() => router.push(`/(app)/campaigns/${activeCampaign.id}/notes/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="document-text-outline" size={48} color={c.textFaint} />
              <Text style={[styles.emptyTitle, { color: c.textMuted }]}>
                {search || activeTag ? 'No notes found' : 'No Notes Yet'}
              </Text>
              {!search && !activeTag && (
                <Text style={[styles.emptySub, { color: c.textFaint }]}>
                  Start documenting your campaign.
                </Text>
              )}
            </View>
          }
        />
      )}

      {/* ── FAB ── */}
      {activeCampaign && (
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: c.primary }]}
          onPress={() => router.push(`/(app)/campaigns/${activeCampaign.id}/notes/new`)}
          activeOpacity={0.85}
        >
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  fill:           { flex: 1 },
  header:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, borderBottomWidth: 1 },
  screenTitle:    { fontSize: 11, fontWeight: '700', letterSpacing: 2.5, textTransform: 'uppercase' },
  headerActions:  { flexDirection: 'row', gap: SPACING.md, alignItems: 'center' },
  titleBar:       { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, borderBottomWidth: 1, gap: SPACING.sm },
  pageTitle:      { fontSize: 28, fontWeight: '800', marginTop: SPACING.sm },
  searchBar:      { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, borderWidth: 1, borderRadius: 10, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  searchInput:    { flex: 1, fontSize: 14, paddingVertical: 0 },
  campaignHint:   { flexDirection: 'row', alignItems: 'center', gap: 4 },
  campaignHintText:{ fontSize: 12 },
  tagFilterRow:   { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  tagPill:        { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2 },
  tagPillText:    { fontSize: 13 },
  loading:        { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list:           { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: 100, gap: SPACING.sm },
  // Note card
  noteCard:       { borderWidth: 1, padding: SPACING.md, gap: SPACING.xs },
  noteCardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: SPACING.sm },
  noteTitleRow:   { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, flex: 1 },
  noteTypeIcon:   { width: 20, height: 20, borderRadius: 4, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  noteTitle:      { fontSize: 15, fontWeight: '600', flex: 1 },
  noteMeta:       { flexDirection: 'row', alignItems: 'center', flexShrink: 0 },
  noteDate:       { fontSize: 11 },
  tagRow:         { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  tag:            { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  tagText:        { fontSize: 11, fontWeight: '600' },
  notePreview:    { fontSize: 13, lineHeight: 19 },
  // Empty
  empty:          { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60, gap: SPACING.sm },
  emptyTitle:     { fontSize: 16, fontWeight: '600' },
  emptySub:       { fontSize: 12, textAlign: 'center', paddingHorizontal: SPACING.xl },
  emptyBtn:       { marginTop: SPACING.sm, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md },
  emptyBtnText:   { fontSize: 14, fontWeight: '700', color: '#fff' },
  // FAB
  fab:            { position: 'absolute', bottom: 90, right: SPACING.lg, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
})
