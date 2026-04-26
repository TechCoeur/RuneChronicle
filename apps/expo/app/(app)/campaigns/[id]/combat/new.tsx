import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCreateEncounter } from '@runechronicle/api'
import { useUserRole } from '@/hooks/useUserRole'
import { SPACING } from '@/constants/designTokens'
import { useTheme } from '@/hooks/useTheme'

export default function NewEncounterScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { id } = useLocalSearchParams<{ id: string }>()
  const [name, setName] = useState('')
  const [notes, setNotes] = useState('')
  const createEncounter = useCreateEncounter()
  const { isDM, isLoading: isLoadingRole } = useUserRole(id)

  useEffect(() => {
    if (!isLoadingRole && !isDM) router.back()
  }, [isDM, isLoadingRole])

  async function handleCreate() {
    if (!name.trim()) {
      Alert.alert('Name required', 'Give this encounter a name to proceed.')
      return
    }

    try {
      const encounter = await createEncounter.mutateAsync({
        campaign_id: id,
        name: name.trim(),
        notes: notes.trim() || undefined,
      })
      router.replace(`/(app)/campaigns/${id}/combat/${encounter.id}`)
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
          New Encounter
        </Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        style={styles.fill}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
          Set up your combat encounter before the swords are drawn.
        </Text>

        {/* Name */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            Encounter Name *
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
            placeholder="Goblin Ambush at Triboar Trail"
            placeholderTextColor={c.textFaint}
            value={name}
            onChangeText={setName}
            maxLength={100}
          />
        </View>

        {/* Notes */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            Notes (optional)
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
            placeholder="Encounter context, tactics, rewards…"
            placeholderTextColor={c.textFaint}
            value={notes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
            maxLength={1000}
          />
          <Text style={[styles.charCount, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
            {notes.length}/1000
          </Text>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[
            styles.submitBtn,
            {
              backgroundColor: createEncounter.isPending || !name.trim() ? c.primary + '66' : c.primary,
              borderRadius: b.md,
            },
          ]}
          onPress={handleCreate}
          disabled={createEncounter.isPending || !name.trim()}
        >
          <Text style={[styles.submitText, { fontFamily: theme.fonts.btn.family }]}>
            {createEncounter.isPending ? 'Creating…' : 'Create Encounter'}
          </Text>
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
  pageSub: { fontSize: 14 },
  fieldWrap: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600' },
  input: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  textArea: { minHeight: 120 },
  charCount: { fontSize: 11, textAlign: 'right' },
  submitBtn: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
  },
  submitText: { color: '#fff', fontSize: 15, fontWeight: '800' },
})
