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
import { useNote, useUpdateNote, useDeleteNote } from '@runechronicle/api'
import { SPACING } from '@/constants/designTokens'
import { useTheme } from '@/hooks/useTheme'

export default function NoteDetailScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { id, noteId } = useLocalSearchParams<{ id: string; noteId: string }>()
  const { data: note, isLoading } = useNote(noteId)
  const updateNote = useUpdateNote()
  const deleteNote = useDeleteNote()

  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState<string | null>(null)
  const [content, setContent] = useState<string | null>(null)
  const [isShared, setIsShared] = useState<boolean | null>(null)

  const currentTitle = title ?? note?.title ?? ''
  const currentContent = content ?? note?.content ?? ''
  const currentIsShared = isShared ?? note?.is_shared ?? false

  function startEditing() {
    setTitle(note?.title ?? '')
    setContent(note?.content ?? '')
    setIsShared(note?.is_shared ?? false)
    setIsEditing(true)
  }

  function cancelEditing() {
    setTitle(null)
    setContent(null)
    setIsShared(null)
    setIsEditing(false)
  }

  async function handleSave() {
    if (!currentTitle.trim()) {
      Alert.alert('Title required', 'Please give this note a title.')
      return
    }
    try {
      await updateNote.mutateAsync({
        id: noteId,
        input: {
          title: currentTitle.trim(),
          content: currentContent.trim() || undefined,
          is_shared: currentIsShared,
        },
      })
      setIsEditing(false)
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  function handleDelete() {
    Alert.alert(
      'Delete Note',
      `Delete "${note?.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteNote.mutateAsync({ id: noteId, campaignId: id })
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

  if (!note) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <Text style={[styles.notFoundText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
          Note not found.
        </Text>
      </View>
    )
  }

  if (isEditing) {
    return (
      <KeyboardAvoidingView
        style={[styles.fill, { backgroundColor: c.bg }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Edit Header */}
        <View
          style={[
            styles.header,
            { backgroundColor: c.surface, borderBottomColor: c.border + '44', borderBottomWidth: 1 },
          ]}
        >
          <TouchableOpacity onPress={cancelEditing}>
            <Ionicons name="arrow-back" size={22} color={c.primary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
            Edit Note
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
              value={currentTitle}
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
              value={currentContent}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Share toggle */}
          <View
            style={[
              styles.toggleRow,
              { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg },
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
              value={currentIsShared}
              onValueChange={setIsShared}
              trackColor={{ false: c.border, true: c.primary }}
              thumbColor="#fff"
            />
          </View>

          {/* Save */}
          <TouchableOpacity
            style={[
              styles.submitBtn,
              {
                backgroundColor: updateNote.isPending ? c.primary + '66' : c.primary,
                borderRadius: b.md,
              },
            ]}
            onPress={handleSave}
            disabled={updateNote.isPending}
          >
            {updateNote.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={[styles.submitText, { fontFamily: theme.fonts.btn.family }]}>Save Changes</Text>
            )}
          </TouchableOpacity>

          {/* Delete */}
          <TouchableOpacity
            style={[styles.dangerBtn, { borderColor: c.danger + '88', borderRadius: b.md }]}
            onPress={handleDelete}
          >
            <Text style={[styles.dangerText, { color: c.danger, fontFamily: theme.fonts.btn.family }]}>
              Delete Note
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    )
  }

  // View mode
  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      {/* View Header */}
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
          {note.title}
        </Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={startEditing}>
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
        {/* Meta */}
        <View style={styles.metaRow}>
          {note.is_shared ? (
            <View style={[styles.badge, { backgroundColor: '#0EA5E933' }]}>
              <Text style={[styles.badgeText, { color: '#38BDF8' }]}>Shared with Players</Text>
            </View>
          ) : (
            <View style={[styles.badge, { backgroundColor: '#F59E0B22' }]}>
              <Text style={[styles.badgeText, { color: '#F59E0B' }]}>DM Only</Text>
            </View>
          )}
          <Text style={[styles.dateText, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
            {new Date(note.updated_at).toLocaleDateString()}
          </Text>
        </View>

        {/* Content card */}
        <View
          style={[
            styles.contentCard,
            { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg },
          ]}
        >
          {note.content ? (
            <Text style={[styles.contentText, { color: c.text, fontFamily: theme.fonts.body.family }]}>
              {note.content}
            </Text>
          ) : (
            <Text style={[styles.emptyContent, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>
              No content written yet.
            </Text>
          )}
        </View>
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
  submitBtn: { minHeight: 50, alignItems: 'center', justifyContent: 'center' },
  submitText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  dangerBtn: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  dangerText: { fontSize: 15, fontWeight: '700' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  badge: { borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  dateText: { fontSize: 12 },
  contentCard: { borderWidth: 1, padding: SPACING.md },
  contentText: { fontSize: 16, lineHeight: 26 },
  emptyContent: { fontSize: 14, fontStyle: 'italic' },
})
