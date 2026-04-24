import { useState, useMemo } from 'react'
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, TextInput, ActivityIndicator, RefreshControl,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useCampaigns } from '@runechronicle/api'
import type { CampaignWithDM } from '@runechronicle/types'
import { CampaignCard } from '@/components/CampaignCard'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

export default function CampaignListScreen() {
  const insets = useSafeAreaInsets()
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const { data: campaigns, isLoading, refetch, isRefetching } = useCampaigns()
  const [search, setSearch] = useState('')
  const [showSearch, setShowSearch] = useState(false)

  const filtered = useMemo(() => {
    const list = (campaigns ?? []) as CampaignWithDM[]
    if (!search.trim()) return list
    const q = search.toLowerCase()
    return list.filter((cp) =>
      cp.name.toLowerCase().includes(q) ||
      (cp.dungeon_master?.display_name ?? cp.dungeon_master?.username ?? '').toLowerCase().includes(q)
    )
  }, [campaigns, search])

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      {/* ── Screen header ── */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.sm, backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
        <Text style={[styles.screenTitle, { color: c.text, fontFamily: theme.fonts.caption.family }]}>
          CAMPAIGNS
        </Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={() => setShowSearch((v) => !v)}
          >
            <Ionicons name={showSearch ? 'search' : 'search-outline'} size={22} color={showSearch ? c.primary : c.textMuted} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Page title ── */}
      <View style={[styles.titleBar, { backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
        <Text style={[styles.pageTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
          Campaigns
        </Text>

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
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={16} color={c.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        )}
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
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={c.primary} />
          }
          renderItem={({ item }) => (
            <CampaignCard
              campaign={item}
              onPress={() => router.push(`/(app)/campaigns/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="book-outline" size={48} color={c.textFaint} />
              <Text style={[styles.emptyTitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                {search ? 'No campaigns found' : 'No Campaigns Yet'}
              </Text>
              {!search && (
                <Text style={[styles.emptySub, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                  Create your first campaign to start your adventure.
                </Text>
              )}
            </View>
          }
        />
      )}

      {/* ── FAB ── */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: c.primary }]}
        onPress={() => router.push('/(app)/campaigns/new')}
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
  loading:      { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list:         { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: 100 },
  empty:        { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60, gap: SPACING.sm },
  emptyTitle:   { fontSize: 16, fontWeight: '600' },
  emptySub:     { fontSize: 12, textAlign: 'center', paddingHorizontal: SPACING.xl },
  fab:          { position: 'absolute', bottom: 90, right: SPACING.lg, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
})
