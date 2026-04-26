import { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useQuest, useUpdateQuest, useDeleteQuest } from '@runechronicle/api'
import type { QuestStatus } from '@runechronicle/types'
import { SPACING } from '@/constants/designTokens'
import { useTheme } from '@/hooks/useTheme'

const STATUS_OPTIONS: { value: QuestStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
  { value: 'hidden', label: 'Hidden' },
]

export default function EditQuestScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { id, questId } = useLocalSearchParams<{ id: string; questId: string }>()
  const { data: quest, isLoading } = useQuest(questId)
  const updateQuest = useUpdateQuest()
  const deleteQuest = useDeleteQuest()

  const [title, setTitle] = useState<string | null>(null)
  const [description, setDescription] = useState<string | null>(null)
  const [questGiver, setQuestGiver] = useState<string | null>(null)
  const [reward, setReward] = useState<string | null>(null)
  const [isMainStory, setIsMainStory] = useState<boolean | null>(null)
  const [status, setStatus] = useState<QuestStatus | null>(null)
  const [notes, setNotes] = useState<string | null>(null)

  const currentTitle = title ?? quest?.title ?? ''
  const currentDescription = description ?? quest?.description ?? ''
  const currentQuestGiver = questGiver ?? quest?.quest_giver ?? ''
  const currentReward = reward ?? quest?.reward ?? ''
  const currentIsMainStory = isMainStory ?? quest?.is_main_story ?? false
  const currentStatus = status ?? quest?.status ?? 'active'
  const currentNotes = notes ?? quest?.notes ?? ''

  async function handleSave() {
    if (!currentTitle.trim()) {
      Alert.alert('Title required', 'Please give this quest a title.')
      return
    }
    try {
      await updateQuest.mutateAsync({
        id: questId,
        input: {
          title: currentTitle.trim(),
          description: currentDescription.trim() || undefined,
          quest_giver: currentQuestGiver.trim() || undefined,
          reward: currentReward.trim() || undefined,
          is_main_story: currentIsMainStory,
          status: currentStatus,
          notes: currentNotes.trim() || undefined,
        },
      })
      router.back()
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  function handleDelete() {
    Alert.alert(
      'Delete Quest',
      'Are you sure you want to delete this quest? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteQuest.mutateAsync({ id: questId, campaignId: id })
              router.back()
              router.back()
            } catch (err) {
              Alert.alert('Error', (err as Error).message)
            }
          },
        },
      ]
    )
  }

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.primary} />
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={[styles.fill, { backgroundColor: c.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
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
        <Text style={[styles.headerTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
          Edit Quest
        </Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        style={styles.fill}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            Title *
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                color: c.text,
                backgroundColor: c.surface,
                borderColor: c.border,
                borderRadius: b.md,
                fontFamily: theme.fonts.body.family,
              },
            ]}
            placeholder="Quest title"
            placeholderTextColor={c.textFaint}
            value={currentTitle}
            onChangeText={setTitle}
            maxLength={150}
          />
        </View>

        {/* Description */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            Description
          </Text>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              {
                color: c.text,
                backgroundColor: c.surface,
                borderColor: c.border,
                borderRadius: b.md,
                fontFamily: theme.fonts.body.family,
              },
            ]}
            placeholder="Quest details…"
            placeholderTextColor={c.textFaint}
            value={currentDescription}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Quest Giver */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            Quest Giver
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                color: c.text,
                backgroundColor: c.surface,
                borderColor: c.border,
                borderRadius: b.md,
                fontFamily: theme.fonts.body.family,
              },
            ]}
            placeholder="NPC name"
            placeholderTextColor={c.textFaint}
            value={currentQuestGiver}
            onChangeText={setQuestGiver}
            maxLength={100}
          />
        </View>

        {/* Reward */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            Reward
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                color: c.text,
                backgroundColor: c.surface,
                borderColor: c.border,
                borderRadius: b.md,
                fontFamily: theme.fonts.body.family,
              },
            ]}
            placeholder="e.g. 50 gp, magic item"
            placeholderTextColor={c.textFaint}
            value={currentReward}
            onChangeText={setReward}
            maxLength={200}
          />
        </View>

        {/* Is Main Story */}
        <View
          style={[
            styles.toggleRow,
            { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.toggleLabel, { color: c.text, fontFamily: theme.fonts.body.family }]}>
              Main Story Quest
            </Text>
            <Text style={[styles.toggleSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              Mark as part of the primary story arc
            </Text>
          </View>
          <Switch
            value={currentIsMainStory}
            onValueChange={setIsMainStory}
            trackColor={{ false: c.border, true: c.primary }}
            thumbColor="#fff"
          />
        </View>

        {/* Status */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            Status
          </Text>
          <View style={styles.statusRow}>
            {STATUS_OPTIONS.map((opt) => {
              const selected = currentStatus === opt.value
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    styles.statusOption,
                    selected
                      ? { backgroundColor: c.primary, borderColor: c.primary, borderRadius: b.md }
                      : { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md },
                  ]}
                  onPress={() => setStatus(opt.value)}
                >
                  <Text
                    style={[
                      styles.statusOptionText,
                      { color: selected ? '#fff' : c.textMuted, fontFamily: theme.fonts.btn.family },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
        </View>

        {/* Notes */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            Notes
          </Text>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              {
                color: c.text,
                backgroundColor: c.surface,
                borderColor: c.border,
                borderRadius: b.md,
                fontFamily: theme.fonts.body.family,
              },
            ]}
            placeholder="Additional notes…"
            placeholderTextColor={c.textFaint}
            value={currentNotes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Save */}
        <TouchableOpacity
          style={[
            styles.submitBtn,
            { backgroundColor: updateQuest.isPending ? c.primary + '66' : c.primary, borderRadius: b.md },
          ]}
          onPress={handleSave}
          disabled={updateQuest.isPending}
        >
          {updateQuest.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={[styles.submitText, { fontFamily: theme.fonts.btn.family }]}>Save Changes</Text>
          )}
        </TouchableOpacity>

        {/* Delete */}
        <TouchableOpacity
          style={[styles.dangerBtn, { borderColor: c.danger + '88', borderRadius: b.md }]}
          onPress={handleDelete}
          disabled={deleteQuest.isPending}
        >
          <Text style={[styles.dangerText, { color: c.danger, fontFamily: theme.fonts.btn.family }]}>
            Delete Quest
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  container: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.lg, gap: SPACING.md },
  fieldWrap: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600' },
  input: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  textArea: { minHeight: 120 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderWidth: 1,
    gap: SPACING.sm,
  },
  toggleLabel: { fontSize: 15, fontWeight: '600' },
  toggleSub: { fontSize: 12, marginTop: 2 },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statusOption: { paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1 },
  statusOptionText: { fontSize: 13, fontWeight: '700' },
  submitBtn: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
  },
  submitText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  dangerBtn: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  dangerText: { fontSize: 15, fontWeight: '700' },
})
