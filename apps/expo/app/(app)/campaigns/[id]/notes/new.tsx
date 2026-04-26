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
import { useCreateNote } from '@runechronicle/api'
import { SPACING } from '@/constants/designTokens'
import { useTheme } from '@/hooks/useTheme'

export default function NewNoteScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { id } = useLocalSearchParams<{ id: string }>()
  const createNote = useCreateNote()

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [isShared, setIsShared] = useState(false)

  async function handleCreate() {
    if (!title.trim()) {
      Alert.alert('Title required', 'Please give this note a title.')
      return
    }
    try {
      await createNote.mutateAsync({
        campaign_id: id,
        title: title.trim(),
        content: content.trim() || undefined,
        is_shared: isShared,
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
          New Note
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
            placeholder="Note title"
            placeholderTextColor={c.textFaint}
            value={title}
            onChangeText={setTitle}
            maxLength={150}
          />
        </View>

        {/* Content */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            Content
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
            placeholder="Write your note here…"
            placeholderTextColor={c.textFaint}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Share toggle */}
        <View
          style={[
            styles.toggleRow,
            {
              backgroundColor: c.surface,
              borderColor: c.border,
              borderRadius: b.lg,
            },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.toggleLabel, { color: c.text, fontFamily: theme.fonts.body.family }]}>
              Share with Players
            </Text>
            <Text style={[styles.toggleSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              When enabled, players can read this note
            </Text>
          </View>
          <Switch
            value={isShared}
            onValueChange={setIsShared}
            trackColor={{ false: c.border, true: c.primary }}
            thumbColor="#fff"
          />
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[
            styles.submitBtn,
            { backgroundColor: createNote.isPending ? c.primary + '66' : c.primary, borderRadius: b.md },
          ]}
          onPress={handleCreate}
          disabled={createNote.isPending}
        >
          {createNote.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={[styles.submitText, { fontFamily: theme.fonts.btn.family }]}>Create Note</Text>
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
  textArea: { minHeight: 250 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderWidth: 1,
    gap: SPACING.sm,
  },
  toggleLabel: { fontSize: 15, fontWeight: '600' },
  toggleSub: { fontSize: 12, marginTop: 2 },
  submitBtn: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
  },
  submitText: { color: '#fff', fontSize: 15, fontWeight: '800' },
})
