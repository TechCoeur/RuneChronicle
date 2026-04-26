import { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useQuests, useDeleteQuest } from '@runechronicle/api'
import type { Quest, QuestStatus } from '@runechronicle/types'
import { SPACING } from '@/constants/designTokens'
import { useTheme } from '@/hooks/useTheme'

const STATUS_COLORS: Record<QuestStatus, string> = {
  active: '#10B981',
  completed: '#8B5CF6',
  failed: '#EF4444',
  hidden: '#6B7280',
}

const STATUS_LABELS: Record<QuestStatus, string> = {
  active: 'Active',
  completed: 'Completed',
  failed: 'Failed',
  hidden: 'Hidden',
}

type Tab = 'all' | 'active' | 'completed'

const TABS: { key: Tab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
]

export default function QuestsListScreen() {
  const insets = useSafeAreaInsets()
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: quests, isLoading } = useQuests(id)
  const deleteQuest = useDeleteQuest()
  const [activeTab, setActiveTab] = useState<Tab>('all')

  const filtered = (quests ?? []).filter((q: Quest) => {
    if (activeTab === 'all') return true
    if (activeTab === 'active') return q.status === 'active' || q.status === 'failed'
    if (activeTab === 'completed') return q.status === 'completed'
    return true
  })

  function handleDelete(item: Quest) {
    const runDelete = async () => {
      try {
        await deleteQuest.mutateAsync({ id: item.id, campaignId: id })
      } catch (err) {
        Alert.alert('Unable to delete quest', (err as Error).message)
      }
    }

    const message = `Delete "${item.title}"? This cannot be undone.`
    if (Platform.OS === 'web') {
      const browserApi = globalThis as typeof globalThis & { confirm?: (msg: string) => boolean }
      const confirmed = browserApi.confirm ? browserApi.confirm(message) : true
      if (confirmed) void runDelete()
      return
    }

    Alert.alert('Delete Quest', message, [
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
      <ScrollView
        style={styles.fill}
        contentContainerStyle={[styles.container, { paddingTop: insets.top + SPACING.sm }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.topBar}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.crumb, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              Campaigns {'>'} Quests
            </Text>
            <Text style={[styles.pageTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
              Quests
            </Text>
            <Text style={[styles.pageSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              Track and manage your campaign quests.
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
            onPress={() => router.push(`/(app)/campaigns/${id}/quests/new`)}
          >
            <Ionicons name="add" size={15} color="#fff" />
            <Text style={[styles.primaryBtnText, { fontFamily: theme.fonts.btn.family }]}>New Quest</Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabsRow}>
          {TABS.map((tab) => {
            const active = tab.key === activeTab
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tabBtn, active && { borderBottomColor: c.primary }]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Text
                  style={[
                    styles.tabText,
                    { color: active ? c.primary : c.textMuted, fontFamily: theme.fonts.body.family },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            )
          })}
        </View>

        {/* List */}
        <View style={[styles.table, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
          {filtered.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Ionicons name="map-outline" size={44} color={c.textFaint} />
              <Text style={[styles.emptyTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
                No quests yet
              </Text>
              <Text style={[styles.emptySub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                Create a quest to get started.
              </Text>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
                onPress={() => router.push(`/(app)/campaigns/${id}/quests/new`)}
              >
                <Ionicons name="add" size={15} color="#fff" />
                <Text style={[styles.primaryBtnText, { fontFamily: theme.fonts.btn.family }]}>New Quest</Text>
              </TouchableOpacity>
            </View>
          ) : (
            filtered.map((item: Quest) => {
              const statusColor = STATUS_COLORS[item.status]
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.tableRow, { borderBottomColor: c.border + '66' }]}
                  onPress={() => router.push(`/(app)/campaigns/${id}/quests/${item.id}`)}
                >
                  <View style={styles.rowMain}>
                    <View style={styles.rowTitleRow}>
                      {item.is_main_story ? (
                        <Ionicons name="star" size={13} color="#F59E0B" />
                      ) : null}
                      <Text
                        style={[styles.rowTitle, { color: c.primary, fontFamily: theme.fonts.heading.family }]}
                        numberOfLines={1}
                      >
                        {item.title}
                      </Text>
                    </View>
                    {item.quest_giver ? (
                      <Text
                        style={[styles.rowSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}
                        numberOfLines={1}
                      >
                        Given by: {item.quest_giver}
                      </Text>
                    ) : null}
                    <View style={styles.rowMeta}>
                      <View style={[styles.badge, { backgroundColor: statusColor + '33' }]}>
                        <Text style={[styles.badgeText, { color: statusColor }]}>
                          {STATUS_LABELS[item.status]}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.rowActions}>
                    <TouchableOpacity
                      style={[styles.actionBtn, { borderColor: c.border, borderRadius: b.md }]}
                      onPress={() => router.push(`/(app)/campaigns/${id}/quests/${item.id}`)}
                    >
                      <Ionicons name="eye-outline" size={13} color={c.textMuted} />
                      <Text style={[styles.actionText, { color: c.textMuted }]}>View</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.iconAction, { borderColor: c.border, borderRadius: b.md }]}
                      onPress={() => router.push(`/(app)/campaigns/${id}/quests/${item.id}/edit`)}
                    >
                      <Ionicons name="create-outline" size={14} color={c.textMuted} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.iconAction, { borderColor: c.danger + '88', borderRadius: b.md }]}
                      onPress={() => handleDelete(item)}
                    >
                      <Ionicons name="trash-outline" size={14} color={c.danger} />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              )
            })
          )}
        </View>
      </ScrollView>

      {Platform.OS !== 'web' ? (
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: c.primary, borderRadius: b.full }]}
          onPress={() => router.push(`/(app)/campaigns/${id}/quests/new`)}
        >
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
  topBar: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md, flexWrap: 'wrap' },
  crumb: { fontSize: 12 },
  pageTitle: { fontSize: 30, fontWeight: '900' },
  pageSub: { fontSize: 14, marginTop: 2 },
  primaryBtn: { minHeight: 42, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  primaryBtnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    paddingBottom: 4,
  },
  tabBtn: { paddingVertical: 9, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabText: { fontSize: 16, fontWeight: '700' },
  table: { borderWidth: 1, overflow: 'hidden' },
  tableRow: {
    minHeight: 72,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
    paddingVertical: 10,
  },
  rowMain: { flex: 1 },
  rowTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowTitle: { fontSize: 16, fontWeight: '700', flex: 1 },
  rowSub: { fontSize: 13, marginTop: 2 },
  rowMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  badge: { borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  rowActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionBtn: { minHeight: 34, borderWidth: 1, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { fontSize: 12, fontWeight: '700' },
  iconAction: { width: 34, height: 34, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  emptyWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 34, gap: 8 },
  emptyTitle: { fontSize: 22, fontWeight: '900' },
  emptySub: { fontSize: 14 },
  fab: {
    position: 'absolute',
    right: SPACING.lg,
    bottom: SPACING.xl + 46,
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
