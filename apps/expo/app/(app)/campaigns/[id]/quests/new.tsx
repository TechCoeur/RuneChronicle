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
import { useCreateQuest } from '@runechronicle/api'
import type { QuestStatus } from '@runechronicle/types'
import { SPACING } from '@/constants/designTokens'
import { useTheme } from '@/hooks/useTheme'

const STATUS_OPTIONS: { value: QuestStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
  { value: 'hidden', label: 'Hidden' },
]

export default function NewQuestScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { id } = useLocalSearchParams<{ id: string }>()
  const createQuest = useCreateQuest()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [questGiver, setQuestGiver] = useState('')
  const [reward, setReward] = useState('')
  const [isMainStory, setIsMainStory] = useState(false)
  const [status, setStatus] = useState<QuestStatus>('active')
  const [notes, setNotes] = useState('')

  async function handleCreate() {
    if (!title.trim()) {
      Alert.alert('Title required', 'Please give this quest a title.')
      return
    }
    try {
      await createQuest.mutateAsync({
        campaign_id: id,
        title: title.trim(),
        description: description.trim() || undefined,
        quest_giver: questGiver.trim() || undefined,
        reward: reward.trim() || undefined,
        is_main_story: isMainStory,
        status,
        notes: notes.trim() || undefined,
      })
      router.back()
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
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
          New Quest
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
            placeholder="e.g. Recover the Lost Shipment"
            placeholderTextColor={c.textFaint}
            value={title}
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
            placeholder="Quest details and backstory…"
            placeholderTextColor={c.textFaint}
            value={description}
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
            placeholder="e.g. Gundren Rockseeker"
            placeholderTextColor={c.textFaint}
            value={questGiver}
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
            value={reward}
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
            value={isMainStory}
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
              const selected = status === opt.value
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
            placeholder="Additional DM notes…"
            placeholderTextColor={c.textFaint}
            value={notes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[
            styles.submitBtn,
            { backgroundColor: createQuest.isPending ? c.primary + '66' : c.primary, borderRadius: b.md },
          ]}
          onPress={handleCreate}
          disabled={createQuest.isPending}
        >
          {createQuest.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={[styles.submitText, { fontFamily: theme.fonts.btn.family }]}>Create Quest</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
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
})
