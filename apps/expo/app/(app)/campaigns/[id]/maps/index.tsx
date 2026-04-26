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
import { useMaps, useDeleteMap } from '@runechronicle/api'
import type { GameMap, MapType } from '@runechronicle/types'
import { SPACING } from '@/constants/designTokens'
import { useTheme } from '@/hooks/useTheme'

const TYPE_LABELS: Record<MapType, string> = {
  world: 'World',
  regional: 'Regional',
  dungeon: 'Dungeon',
}

const TYPE_COLORS: Record<MapType, string> = {
  world: '#10B981',
  regional: '#3B82F6',
  dungeon: '#F59E0B',
}

export default function MapsListScreen() {
  const insets = useSafeAreaInsets()
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: maps, isLoading } = useMaps(id)
  const deleteMap = useDeleteMap()

  function handleDelete(map: GameMap) {
    const runDelete = async () => {
      try {
        await deleteMap.mutateAsync({ id: map.id, campaignId: id })
      } catch (err) {
        Alert.alert('Unable to delete map', (err as Error).message)
      }
    }

    const message = `Delete "${map.name}"? This cannot be undone.`
    if (Platform.OS === 'web') {
      const browserApi = globalThis as typeof globalThis & { confirm?: (msg: string) => boolean }
      const confirmed = browserApi.confirm ? browserApi.confirm(message) : true
      if (confirmed) void runDelete()
      return
    }

    Alert.alert('Delete Map', message, [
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
              Campaigns {'>'} Maps
            </Text>
            <Text style={[styles.pageTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
              Maps
            </Text>
            <Text style={[styles.pageSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              View and manage your campaign maps.
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
            onPress={() => router.push(`/(app)/campaigns/${id}/maps/new`)}
          >
            <Ionicons name="add" size={15} color="#fff" />
            <Text style={[styles.primaryBtnText, { fontFamily: theme.fonts.btn.family }]}>New Map</Text>
          </TouchableOpacity>
        </View>

        {/* List */}
        <View style={[styles.table, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
          {!maps || maps.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Ionicons name="map-outline" size={44} color={c.textFaint} />
              <Text style={[styles.emptyTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
                No maps yet
              </Text>
              <Text style={[styles.emptySub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                Add your first map to get started.
              </Text>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
                onPress={() => router.push(`/(app)/campaigns/${id}/maps/new`)}
              >
                <Ionicons name="add" size={15} color="#fff" />
                <Text style={[styles.primaryBtnText, { fontFamily: theme.fonts.btn.family }]}>New Map</Text>
              </TouchableOpacity>
            </View>
          ) : (
            maps.map((map: GameMap) => {
              const typeColor = TYPE_COLORS[map.type as MapType]
              return (
                <TouchableOpacity
                  key={map.id}
                  style={[styles.tableRow, { borderBottomColor: c.border + '66' }]}
                  onPress={() => router.push(`/(app)/campaigns/${id}/maps/${map.id}`)}
                >
                  <View style={[styles.mapIcon, { backgroundColor: c.border + '55', borderRadius: b.md }]}>
                    <Ionicons name="map-outline" size={20} color={c.textMuted} />
                  </View>
                  <View style={styles.rowMain}>
                    <Text
                      style={[styles.rowTitle, { color: c.primary, fontFamily: theme.fonts.heading.family }]}
                      numberOfLines={1}
                    >
                      {map.name}
                    </Text>
                    <View style={styles.rowMeta}>
                      <View style={[styles.badge, { backgroundColor: typeColor + '33' }]}>
                        <Text style={[styles.badgeText, { color: typeColor }]}>
                          {TYPE_LABELS[map.type as MapType]}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.rowActions}>
                    <TouchableOpacity
                      style={[styles.actionBtn, { borderColor: c.border, borderRadius: b.md }]}
                      onPress={() => router.push(`/(app)/campaigns/${id}/maps/${map.id}`)}
                    >
                      <Ionicons name="eye-outline" size={13} color={c.textMuted} />
                      <Text style={[styles.actionText, { color: c.textMuted }]}>View</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.iconAction, { borderColor: c.border, borderRadius: b.md }]}
                      onPress={() => router.push(`/(app)/campaigns/${id}/maps/${map.id}/edit`)}
                    >
                      <Ionicons name="create-outline" size={14} color={c.textMuted} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.iconAction, { borderColor: c.danger + '88', borderRadius: b.md }]}
                      onPress={() => handleDelete(map)}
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
          onPress={() => router.push(`/(app)/campaigns/${id}/maps/new`)}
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
  table: { borderWidth: 1, overflow: 'hidden' },
  tableRow: {
    minHeight: 72,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 10,
    paddingVertical: 10,
  },
  mapIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  rowMain: { flex: 1 },
  rowTitle: { fontSize: 16, fontWeight: '700' },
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
