import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator, StyleSheet } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSpells, useMonsters, useMagicItems } from '@runechronicle/api'
import type { Open5eSpell, Open5eMonster, Open5eMagicItem } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

type ReferenceTab = 'spells' | 'monsters' | 'items'

interface TabConfig {
  key: ReferenceTab
  label: string
  icon: keyof typeof Ionicons.glyphMap
}

const TABS: TabConfig[] = [
  { key: 'spells', label: 'Spells', icon: 'sparkles-outline' },
  { key: 'monsters', label: 'Monsters', icon: 'skull-outline' },
  { key: 'items', label: 'Items', icon: 'diamond-outline' },
]

function BaseRow({
  title,
  subtitle,
  onPress,
  accent,
}: {
  title: string
  subtitle: string
  onPress: () => void
  accent: string
}) {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders

  return (
    <TouchableOpacity
      style={[styles.resultRow, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.resultText}>
        <Text style={[styles.resultTitle, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>{title}</Text>
        <Text style={[styles.resultSubtitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]} numberOfLines={1}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={accent} />
    </TouchableOpacity>
  )
}

function SpellsPanel({ query }: { query: string }) {
  const { data, isLoading, isFetching } = useSpells(query)
  const results = data?.results ?? []
  const { theme } = useTheme()
  const c = theme.colors

  if (query.length < 2) return <EmptySearch text="Type at least 2 characters to search spells." />
  if (isLoading || isFetching) return <ActivityIndicator color={c.goldMid} style={styles.loader} />
  if (!results.length) return <EmptySearch text={`No spells found for "${query}".`} />

  return (
    <FlatList
      data={results}
      keyExtractor={(item) => item.slug}
      scrollEnabled={false}
      contentContainerStyle={styles.resultsList}
      renderItem={({ item }: { item: Open5eSpell }) => (
        <BaseRow
          title={item.name}
          subtitle={`${item.level === '0' ? 'Cantrip' : `Level ${item.level}`} · ${item.school}`}
          onPress={() => router.push(`/(app)/tools/reference/spells/${item.slug}` as any)}
          accent={c.goldMid}
        />
      )}
    />
  )
}

function MonstersPanel({ query }: { query: string }) {
  const { data, isLoading, isFetching } = useMonsters(query)
  const results = data?.results ?? []
  const { theme } = useTheme()
  const c = theme.colors

  if (query.length < 2) return <EmptySearch text="Type at least 2 characters to search monsters." />
  if (isLoading || isFetching) return <ActivityIndicator color={c.goldMid} style={styles.loader} />
  if (!results.length) return <EmptySearch text={`No monsters found for "${query}".`} />

  return (
    <FlatList
      data={results}
      keyExtractor={(item) => item.slug}
      scrollEnabled={false}
      contentContainerStyle={styles.resultsList}
      renderItem={({ item }: { item: Open5eMonster }) => (
        <BaseRow
          title={item.name}
          subtitle={`${[item.size, item.type, item.subtype ? `(${item.subtype})` : ''].filter(Boolean).join(' ')} · CR ${item.challenge_rating}`}
          onPress={() => router.push(`/(app)/tools/reference/monsters/${item.slug}` as any)}
          accent={c.accent}
        />
      )}
    />
  )
}

function ItemsPanel({ query }: { query: string }) {
  const { data, isLoading, isFetching } = useMagicItems(query)
  const results = data?.results ?? []
  const { theme } = useTheme()
  const c = theme.colors

  if (query.length < 2) return <EmptySearch text="Type at least 2 characters to search items." />
  if (isLoading || isFetching) return <ActivityIndicator color={c.goldMid} style={styles.loader} />
  if (!results.length) return <EmptySearch text={`No magic items found for "${query}".`} />

  return (
    <FlatList
      data={results}
      keyExtractor={(item) => item.slug}
      scrollEnabled={false}
      contentContainerStyle={styles.resultsList}
      renderItem={({ item }: { item: Open5eMagicItem }) => (
        <BaseRow
          title={item.name}
          subtitle={`${item.type}${item.rarity ? ` · ${item.rarity}` : ''}`}
          onPress={() => router.push(`/(app)/tools/reference/items/${item.slug}` as any)}
          accent={c.gem}
        />
      )}
    />
  )
}

function EmptySearch({ text }: { text: string }) {
  const { theme } = useTheme()
  const c = theme.colors

  return (
    <View style={styles.emptySearch}>
      <Ionicons name="search-outline" size={28} color={c.textFaint} />
      <Text style={[styles.emptySearchText, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>{text}</Text>
    </View>
  )
}

export default function ReferenceIndexScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders

  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<ReferenceTab>('spells')

  return (
    <FlatList
      style={[styles.fill, { backgroundColor: c.bg }]}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      data={[]}
      renderItem={null}
      ListHeaderComponent={
        <View>
          <Text style={[styles.title, { color: c.gem, fontFamily: theme.fonts.heading.family }]}>SRD Reference</Text>
          <Text style={[styles.subtitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Search the D&D 5e System Reference Document.</Text>

          <View style={[styles.searchBar, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}>
            <Ionicons name="search-outline" size={18} color={c.textFaint} />
            <TextInput
              style={[styles.searchInput, { color: c.text }]}
              placeholder={`Search ${activeTab}...`}
              placeholderTextColor={c.textFaint}
              value={query}
              onChangeText={setQuery}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={c.textFaint} />
              </TouchableOpacity>
            )}
          </View>

          <View style={[styles.tabRow, { backgroundColor: c.surface, borderRadius: b.md }]}>
            {TABS.map((tab) => {
              const active = activeTab === tab.key
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    styles.tabButton,
                    {
                      borderRadius: b.sm,
                      backgroundColor: active ? `${c.goldMid}22` : 'transparent',
                    },
                  ]}
                  onPress={() => setActiveTab(tab.key)}
                  activeOpacity={0.8}
                >
                  <Ionicons name={tab.icon} size={14} color={active ? c.goldMid : c.textMuted} />
                  <Text style={[styles.tabText, { color: active ? c.goldMid : c.textMuted }]}>{tab.label}</Text>
                </TouchableOpacity>
              )
            })}
          </View>

          {activeTab === 'spells' && <SpellsPanel query={query} />}
          {activeTab === 'monsters' && <MonstersPanel query={query} />}
          {activeTab === 'items' && <ItemsPanel query={query} />}
        </View>
      }
    />
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrollContent: { padding: SPACING.xl, paddingBottom: SPACING.xxxl },
  title: { fontSize: 26, fontWeight: '800', marginBottom: SPACING.xs },
  subtitle: { fontSize: 12, marginBottom: SPACING.lg },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
  },
  searchInput: { flex: 1, fontSize: 15 },
  tabRow: { flexDirection: 'row', padding: 2, marginBottom: SPACING.lg },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: SPACING.sm,
  },
  tabText: { fontSize: 12, fontWeight: '600' },
  loader: { marginTop: SPACING.lg },
  emptySearch: { alignItems: 'center', paddingVertical: SPACING.xxl, gap: SPACING.sm },
  emptySearchText: { fontSize: 12, textAlign: 'center' },
  resultsList: { gap: SPACING.sm },
  resultRow: {
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  resultText: { flex: 1, gap: 2 },
  resultTitle: { fontSize: 15, fontWeight: '700' },
  resultSubtitle: { fontSize: 12 },
})
