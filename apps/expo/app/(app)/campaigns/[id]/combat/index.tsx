import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useDeleteEncounter, useEncounters } from '@runechronicle/api'
import type { Encounter, EncounterStatus } from '@runechronicle/types'
import { useUserRole } from '@/hooks/useUserRole'
import { SPACING } from '@/constants/designTokens'
import { useTheme } from '@/hooks/useTheme'

const STATUS_COLORS: Record<EncounterStatus, string> = {
  planned: '#F59E0B',
  active: '#10B981',
  completed: '#6B7280',
}

const STATUS_LABELS: Record<EncounterStatus, string> = {
  planned: 'Planned',
  active: 'Active',
  completed: 'Completed',
}

function EncounterRow({
  item,
  campaignId,
  onDelete,
  isDM,
}: {
  item: Encounter
  campaignId: string
  onDelete: (item: Encounter) => void
  isDM: boolean
}) {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const color = STATUS_COLORS[item.status]

  return (
    <View style={[styles.encounterCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
      <TouchableOpacity
        style={styles.encounterCardTop}
        onPress={() => router.push(`/(app)/campaigns/${campaignId}/combat/${item.id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.encounterCardMain}>
          <Text
            style={[styles.encounterName, { color: c.text, fontFamily: theme.fonts.heading.family }]}
            numberOfLines={1}
          >
            {item.name}
          </Text>
          <View style={styles.encounterMeta}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: color + '22',
                  borderColor: color + '66',
                  borderRadius: b.full,
                },
              ]}
            >
              <View style={[styles.statusDot, { backgroundColor: color }]} />
              <Text style={[styles.statusText, { color, fontFamily: theme.fonts.caption.family }]}>
                {STATUS_LABELS[item.status]}
              </Text>
            </View>
            {item.status !== 'planned' ? (
              <Text style={[styles.roundText, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                Round {item.round}
              </Text>
            ) : null}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={c.textFaint} />
      </TouchableOpacity>

      {isDM ? (
        <View style={styles.encounterActions}>
          <TouchableOpacity
            style={[styles.encounterActionBtn, { borderColor: c.border, borderRadius: b.md }]}
            onPress={() => router.push(`/(app)/campaigns/${campaignId}/combat/${item.id}/edit`)}
          >
            <Ionicons name="create-outline" size={14} color={c.textMuted} />
            <Text style={[styles.encounterActionText, { color: c.textMuted, fontFamily: theme.fonts.btn.family }]}>
              Edit
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.encounterActionBtn, { borderColor: c.danger + '66', borderRadius: b.md }]}
            onPress={() => onDelete(item)}
          >
            <Ionicons name="trash-outline" size={14} color={c.danger} />
            <Text style={[styles.encounterActionText, { color: c.danger, fontFamily: theme.fonts.btn.family }]}>
              Delete
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  )
}

export default function CombatIndexScreen() {
  const insets = useSafeAreaInsets()
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: encounters, isLoading } = useEncounters(id)
  const deleteEncounter = useDeleteEncounter()
  const { isDM } = useUserRole(id)

  function handleDelete(item: Encounter) {
    Alert.alert('Delete Encounter', `Delete "${item.name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteEncounter.mutateAsync({ id: item.id, campaignId: id })
          } catch (err) {
            Alert.alert('Error', (err as Error).message)
          }
        },
      },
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
      {/* Header */}
      <View style={[styles.topBar, { paddingTop: insets.top + SPACING.sm }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.crumb, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
            Campaigns {'>'} Combat
          </Text>
          <Text style={[styles.pageTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
            Combat Encounters
          </Text>
          <Text style={[styles.pageSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            Manage and run your campaign battles.
          </Text>
        </View>
        {isDM ? (
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
            onPress={() => router.push(`/(app)/campaigns/${id}/combat/new`)}
          >
            <Ionicons name="add" size={15} color="#fff" />
            <Text style={[styles.primaryBtnText, { fontFamily: theme.fonts.btn.family }]}>New Encounter</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {!encounters?.length ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="shield-outline" size={48} color={c.textFaint} />
          <Text style={[styles.emptyText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            {isDM ? 'No encounters yet. Forge your first battle!' : 'No encounters have been started yet.'}
          </Text>
          {isDM ? (
            <TouchableOpacity
              style={[styles.primaryBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
              onPress={() => router.push(`/(app)/campaigns/${id}/combat/new`)}
            >
              <Ionicons name="add" size={15} color="#fff" />
              <Text style={[styles.primaryBtnText, { fontFamily: theme.fonts.btn.family }]}>New Encounter</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : (
        <FlatList
          data={encounters}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <EncounterRow item={item} campaignId={id} onDelete={handleDelete} isDM={isDM} />
          )}
        />
      )}

      {isDM && Platform.OS !== 'web' ? (
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: c.primary, borderRadius: b.full }]}
          onPress={() => router.push(`/(app)/campaigns/${id}/combat/new`)}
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  crumb: { fontSize: 12 },
  pageTitle: { fontSize: 30, fontWeight: '900' },
  pageSub: { fontSize: 14, marginTop: 2 },
  primaryBtn: { minHeight: 42, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  primaryBtnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  listContent: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl + 60, gap: SPACING.md },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md, paddingHorizontal: SPACING.xl },
  emptyText: { fontSize: 15, textAlign: 'center' },
  encounterCard: { borderWidth: 1 },
  encounterCardTop: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md },
  encounterCardMain: { flex: 1, gap: 6 },
  encounterName: { fontSize: 16, fontWeight: '700' },
  encounterMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontWeight: '700' },
  roundText: { fontSize: 12 },
  encounterActions: { flexDirection: 'row', gap: 8, paddingHorizontal: SPACING.md, paddingBottom: SPACING.md },
  encounterActionBtn: {
    flex: 1,
    height: 36,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  encounterActionText: { fontSize: 12, fontWeight: '700' },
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
