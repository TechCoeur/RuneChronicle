import { useState, useMemo } from 'react'
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, TextInput, ActivityIndicator,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useMyCharacters } from '@runechronicle/api'
import type { Character } from '@runechronicle/types'
import { CharacterCard } from '@/components/CharacterCard'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

type Filter = 'all' | 'mine' | 'campaign'

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all',      label: 'All' },
  { key: 'mine',     label: 'My Characters' },
  { key: 'campaign', label: 'By Campaign' },
]

export default function CharactersScreen() {
  const insets = useSafeAreaInsets()
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const { data: characters, isLoading } = useMyCharacters()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [showSearch, setShowSearch] = useState(false)

  const filtered = useMemo(() => {
    const list = (characters ?? []) as Character[]
    if (!search.trim()) return list
    const q = search.toLowerCase()
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.class?.toLowerCase().includes(q) ||
        c.race?.toLowerCase().includes(q)
    )
  }, [characters, search])

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      {/* ── Screen header ── */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.sm, backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
        <Text style={[styles.screenTitle, { color: c.text, fontFamily: theme.fonts.caption.family }]}>
          CHARACTERS
        </Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={() => setShowSearch((v) => !v)}
          >
            <Ionicons name={showSearch ? 'search' : 'search-outline'} size={22} color={showSearch ? c.primary : c.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="filter-outline" size={22} color={c.textMuted} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Page title + search ── */}
      <View style={[styles.titleBar, { backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
        <Text style={[styles.pageTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
          Characters
        </Text>

        {showSearch && (
          <View style={[styles.searchBar, { backgroundColor: c.bg, borderColor: c.border }]}>
            <Ionicons name="search-outline" size={16} color={c.textMuted} />
            <TextInput
              style={[styles.searchInput, { color: c.text, fontFamily: theme.fonts.body.family }]}
              placeholder="Search characters..."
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

        {/* Filter pills */}
        <View style={styles.filterRow}>
          {FILTERS.map((f) => {
            const isActive = filter === f.key
            return (
              <TouchableOpacity
                key={f.key}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: isActive ? c.surface : 'transparent',
                    borderColor: isActive ? c.border : c.border + '44',
                    borderRadius: b.full,
                  },
                ]}
                onPress={() => setFilter(f.key)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterLabel,
                    { color: isActive ? c.text : c.textMuted, fontFamily: theme.fonts.caption.family, fontWeight: isActive ? '700' : '400' },
                  ]}
                >
                  {f.label}
                  {f.key === 'campaign' && (
                    <Text style={{ color: c.textMuted }}> ▾</Text>
                  )}
                </Text>
              </TouchableOpacity>
            )
          })}
        </View>
      </View>

      {/* ── List ── */}
      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={c.primary} size="large" />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <CharacterCard
              character={item}
              onPress={() => router.push(`/(app)/characters/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="people-outline" size={48} color={c.textFaint} />
              <Text style={[styles.emptyTitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                {search ? 'No characters found' : 'No Characters Yet'}
              </Text>
              {!search && (
                <Text style={[styles.emptySub, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                  Create your first character to use across campaigns.
                </Text>
              )}
            </View>
          }
        />
      )}

      {/* ── FAB ── */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: c.primary }]}
        onPress={() => router.push('/(app)/characters/new')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  fill:         { flex: 1 },
  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, borderBottomWidth: 1 },
  screenTitle:  { fontSize: 11, fontWeight: '700', letterSpacing: 2.5, textTransform: 'uppercase' },
  headerActions:{ flexDirection: 'row', gap: SPACING.md, alignItems: 'center' },
  titleBar:     { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, borderBottomWidth: 1, gap: SPACING.sm },
  pageTitle:    { fontSize: 28, fontWeight: '800', marginTop: SPACING.sm },
  searchBar:    { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, borderWidth: 1, borderRadius: 10, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  searchInput:  { flex: 1, fontSize: 14, paddingVertical: 0 },
  filterRow:    { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  filterPill:   { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2 },
  filterLabel:  { fontSize: 13 },
  loading:      { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list:         { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: 100 },
  empty:        { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60, gap: SPACING.sm },
  emptyTitle:   { fontSize: 16, fontWeight: '600' },
  emptySub:     { fontSize: 12, textAlign: 'center', paddingHorizontal: SPACING.xl },
  fab:          { position: 'absolute', bottom: 90, right: SPACING.lg, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
})
