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
import { useQuest, useDeleteQuest } from '@runechronicle/api'
import type { QuestStatus } from '@runechronicle/types'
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

export default function QuestDetailScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { id, questId } = useLocalSearchParams<{ id: string; questId: string }>()
  const { data: quest, isLoading } = useQuest(questId)
  const deleteQuest = useDeleteQuest()

  function handleDelete() {
    const runDelete = async () => {
      try {
        await deleteQuest.mutateAsync({ id: questId, campaignId: id })
        router.back()
      } catch (err) {
        Alert.alert('Error', (err as Error).message)
      }
    }

    const message = `Delete "${quest?.title}"? This cannot be undone.`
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

  if (!quest) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <Text style={[styles.notFoundText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
          Quest not found.
        </Text>
      </View>
    )
  }

  const statusColor = STATUS_COLORS[quest.status]

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: c.surface, borderBottomColor: c.border + '44', borderBottomWidth: 1 },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={c.primary} />
        </TouchableOpacity>
        <Text
          style={[styles.headerTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}
          numberOfLines={1}
        >
          {quest.title}
        </Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => router.push(`/(app)/campaigns/${id}/quests/${questId}/edit`)}>
            <Ionicons name="pencil-outline" size={22} color={c.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={{ marginLeft: 14 }}>
            <Ionicons name="trash-outline" size={22} color={c.danger} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.fill}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Title & badges */}
        <View style={styles.titleSection}>
          {quest.is_main_story ? (
            <View style={[styles.mainStoryBadge, { backgroundColor: '#F59E0B22', borderRadius: b.full }]}>
              <Ionicons name="star" size={12} color="#F59E0B" />
              <Text style={[styles.mainStoryText, { color: '#F59E0B' }]}>Main Story</Text>
            </View>
          ) : null}
          <Text style={[styles.questTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
            {quest.title}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '33', borderRadius: b.full }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {STATUS_LABELS[quest.status]}
            </Text>
          </View>
        </View>

        {/* Description */}
        <View style={[styles.section, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
          <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
            DESCRIPTION
          </Text>
          {quest.description ? (
            <Text style={[styles.sectionText, { color: c.text, fontFamily: theme.fonts.body.family }]}>
              {quest.description}
            </Text>
          ) : (
            <Text style={[styles.sectionEmpty, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>
              No description provided.
            </Text>
          )}
        </View>

        {/* Quest Giver */}
        {quest.quest_giver ? (
          <View style={[styles.section, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
            <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              QUEST GIVER
            </Text>
            <Text style={[styles.sectionText, { color: c.text, fontFamily: theme.fonts.body.family }]}>
              {quest.quest_giver}
            </Text>
          </View>
        ) : null}

        {/* Reward */}
        {quest.reward ? (
          <View style={[styles.section, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
            <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              REWARD
            </Text>
            <Text style={[styles.sectionText, { color: '#F59E0B', fontFamily: theme.fonts.body.family }]}>
              {quest.reward}
            </Text>
          </View>
        ) : null}

        {/* Notes */}
        {quest.notes ? (
          <View style={[styles.section, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
            <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              NOTES
            </Text>
            <Text style={[styles.sectionText, { color: c.text, fontFamily: theme.fonts.body.family }]}>
              {quest.notes}
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFoundText: { fontSize: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', flex: 1, textAlign: 'center', marginHorizontal: 8 },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  container: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.lg, gap: SPACING.md },
  titleSection: { gap: 8 },
  mainStoryBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4 },
  mainStoryText: { fontSize: 12, fontWeight: '700' },
  questTitle: { fontSize: 26, fontWeight: '900' },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 12, fontWeight: '700' },
  section: { borderWidth: 1, padding: SPACING.md, gap: 6 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  sectionText: { fontSize: 15, lineHeight: 24 },
  sectionEmpty: { fontSize: 14, fontStyle: 'italic' },
})
