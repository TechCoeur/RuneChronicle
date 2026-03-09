import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSpells, useMonsters, useMagicItems } from '@runechronicle/api'
import type { Open5eSpell, Open5eMonster, Open5eMagicItem } from '@runechronicle/types'

// ─── Types ────────────────────────────────────────────────────────────────────

type ReferenceTab = 'spells' | 'monsters' | 'items'

interface TabConfig {
  key: ReferenceTab
  label: string
  icon: string
}

const TABS: TabConfig[] = [
  { key: 'spells', label: 'Spells', icon: 'sparkles-outline' },
  { key: 'monsters', label: 'Monsters', icon: 'skull-outline' },
  { key: 'items', label: 'Items', icon: 'diamond-outline' },
]

// ─── Result row variants ───────────────────────────────────────────────────────

function SpellRow({ item }: { item: Open5eSpell }) {
  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 flex-row items-center justify-between"
      onPress={() => router.push(`/(app)/tools/reference/spells/${item.slug}` as any)}
      activeOpacity={0.7}
    >
      <View className="flex-1 gap-0.5">
        <Text className="text-parchment font-semibold text-base">{item.name}</Text>
        <Text className="text-parchment/50 text-sm capitalize">
          {item.level === '0' ? 'Cantrip' : `Level ${item.level}`} · {item.school}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color="rgba(245,230,200,0.3)" />
    </TouchableOpacity>
  )
}

function MonsterRow({ item }: { item: Open5eMonster }) {
  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 flex-row items-center justify-between"
      onPress={() => router.push(`/(app)/tools/reference/monsters/${item.slug}` as any)}
      activeOpacity={0.7}
    >
      <View className="flex-1 gap-0.5">
        <Text className="text-parchment font-semibold text-base">{item.name}</Text>
        <Text className="text-parchment/50 text-sm capitalize">
          {[item.size, item.type, item.subtype ? `(${item.subtype})` : ''].filter(Boolean).join(' ')} · CR {item.challenge_rating}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color="rgba(245,230,200,0.3)" />
    </TouchableOpacity>
  )
}

function ItemRow({ item }: { item: Open5eMagicItem }) {
  const RARITY_COLORS: Record<string, string> = {
    common: '#9CA3AF',
    uncommon: '#10B981',
    rare: '#3B82F6',
    'very rare': '#8B5CF6',
    legendary: '#F59E0B',
    artifact: '#EF4444',
  }
  const rarityColor = RARITY_COLORS[item.rarity?.toLowerCase()] ?? '#9CA3AF'

  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 flex-row items-center justify-between"
      onPress={() => router.push(`/(app)/tools/reference/items/${item.slug}` as any)}
      activeOpacity={0.7}
    >
      <View className="flex-1 gap-0.5">
        <Text className="text-parchment font-semibold text-base">{item.name}</Text>
        <View className="flex-row items-center gap-2">
          <Text className="text-parchment/50 text-sm capitalize">{item.type}</Text>
          {item.rarity && (
            <Text className="text-xs font-medium capitalize" style={{ color: rarityColor }}>
              · {item.rarity}
            </Text>
          )}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={16} color="rgba(245,230,200,0.3)" />
    </TouchableOpacity>
  )
}

// ─── Inner search panel ────────────────────────────────────────────────────────

function SpellsPanel({ query }: { query: string }) {
  const { data, isLoading, isFetching } = useSpells(query)
  const results = data?.results ?? []

  if (query.length < 2) {
    return (
      <View className="py-10 items-center gap-2">
        <Ionicons name="search-outline" size={32} color="rgba(245,230,200,0.2)" />
        <Text className="text-parchment/40 text-sm">Type at least 2 characters to search spells.</Text>
      </View>
    )
  }
  if (isLoading || isFetching) {
    return <ActivityIndicator color="#c9a84c" className="mt-6" />
  }
  if (!results.length) {
    return (
      <View className="py-10 items-center gap-2">
        <Text className="text-parchment/40 text-sm">No spells found for "{query}".</Text>
      </View>
    )
  }
  return (
    <FlatList
      data={results}
      keyExtractor={(item) => item.slug}
      scrollEnabled={false}
      contentContainerClassName="gap-2"
      renderItem={({ item }) => <SpellRow item={item} />}
    />
  )
}

function MonstersPanel({ query }: { query: string }) {
  const { data, isLoading, isFetching } = useMonsters(query)
  const results = data?.results ?? []

  if (query.length < 2) {
    return (
      <View className="py-10 items-center gap-2">
        <Ionicons name="search-outline" size={32} color="rgba(245,230,200,0.2)" />
        <Text className="text-parchment/40 text-sm">Type at least 2 characters to search monsters.</Text>
      </View>
    )
  }
  if (isLoading || isFetching) {
    return <ActivityIndicator color="#c9a84c" className="mt-6" />
  }
  if (!results.length) {
    return (
      <View className="py-10 items-center gap-2">
        <Text className="text-parchment/40 text-sm">No monsters found for "{query}".</Text>
      </View>
    )
  }
  return (
    <FlatList
      data={results}
      keyExtractor={(item) => item.slug}
      scrollEnabled={false}
      contentContainerClassName="gap-2"
      renderItem={({ item }) => <MonsterRow item={item} />}
    />
  )
}

function ItemsPanel({ query }: { query: string }) {
  const { data, isLoading, isFetching } = useMagicItems(query)
  const results = data?.results ?? []

  if (query.length < 2) {
    return (
      <View className="py-10 items-center gap-2">
        <Ionicons name="search-outline" size={32} color="rgba(245,230,200,0.2)" />
        <Text className="text-parchment/40 text-sm">Type at least 2 characters to search items.</Text>
      </View>
    )
  }
  if (isLoading || isFetching) {
    return <ActivityIndicator color="#c9a84c" className="mt-6" />
  }
  if (!results.length) {
    return (
      <View className="py-10 items-center gap-2">
        <Text className="text-parchment/40 text-sm">No magic items found for "{query}".</Text>
      </View>
    )
  }
  return (
    <FlatList
      data={results}
      keyExtractor={(item) => item.slug}
      scrollEnabled={false}
      contentContainerClassName="gap-2"
      renderItem={({ item }) => <ItemRow item={item} />}
    />
  )
}

// ─── Main screen ───────────────────────────────────────────────────────────────

export default function ReferenceIndexScreen() {
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<ReferenceTab>('spells')

  return (
    <FlatList
      className="flex-1 bg-[#0f0520]"
      contentContainerClassName="pb-12"
      keyboardShouldPersistTaps="handled"
      data={[]}
      renderItem={null}
      ListHeaderComponent={
        <View className="px-5 pt-5">
          <Text className="text-parchment text-2xl font-bold mb-2">SRD Reference</Text>
          <Text className="text-parchment/50 text-sm mb-5">
            Search the D&D 5e System Reference Document.
          </Text>

          {/* Search bar */}
          <View
            className="flex-row items-center gap-3 rounded-xl px-4 py-3 mb-5"
            style={{
              backgroundColor: 'rgba(245,230,200,0.07)',
              borderWidth: 1,
              borderColor: 'rgba(245,230,200,0.15)',
            }}
          >
            <Ionicons name="search-outline" size={18} color="rgba(245,230,200,0.4)" />
            <TextInput
              className="flex-1 text-parchment text-base"
              placeholder={`Search ${activeTab}…`}
              placeholderTextColor="rgba(245,230,200,0.3)"
              value={query}
              onChangeText={setQuery}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                <Ionicons name="close-circle" size={18} color="rgba(245,230,200,0.4)" />
              </TouchableOpacity>
            )}
          </View>

          {/* Tabs */}
          <View
            className="flex-row rounded-xl mb-5 p-0.5"
            style={{ backgroundColor: 'rgba(245,230,200,0.06)' }}
          >
            {TABS.map((tab) => (
              <TouchableOpacity
                key={tab.key}
                className="flex-1 flex-row items-center justify-center gap-1.5 py-2.5 rounded-lg"
                style={
                  activeTab === tab.key
                    ? { backgroundColor: 'rgba(201,168,76,0.2)' }
                    : undefined
                }
                onPress={() => setActiveTab(tab.key)}
              >
                <Ionicons
                  name={tab.icon as any}
                  size={14}
                  color={activeTab === tab.key ? '#c9a84c' : 'rgba(245,230,200,0.4)'}
                />
                <Text
                  className="text-sm font-medium"
                  style={{
                    color: activeTab === tab.key ? '#c9a84c' : 'rgba(245,230,200,0.4)',
                  }}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Panel */}
          {activeTab === 'spells' && <SpellsPanel query={query} />}
          {activeTab === 'monsters' && <MonstersPanel query={query} />}
          {activeTab === 'items' && <ItemsPanel query={query} />}
        </View>
      }
    />
  )
}
