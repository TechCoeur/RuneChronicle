import { useState } from 'react'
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
import { useMap, useUpdateMap, useDeleteMap } from '@runechronicle/api'
import type { MapType } from '@runechronicle/types'
import { SPACING } from '@/constants/designTokens'
import { useTheme } from '@/hooks/useTheme'

const MAP_TYPES: { value: MapType; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { value: 'world', label: 'World', icon: 'globe-outline' },
  { value: 'regional', label: 'Regional', icon: 'map-outline' },
  { value: 'dungeon', label: 'Dungeon', icon: 'grid-outline' },
]

export default function EditMapScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { id, mapId } = useLocalSearchParams<{ id: string; mapId: string }>()
  const { data: map, isLoading } = useMap(mapId)
  const updateMap = useUpdateMap()
  const deleteMap = useDeleteMap()

  const [name, setName] = useState<string | null>(null)
  const [mapType, setMapType] = useState<MapType | null>(null)
  const [notes, setNotes] = useState<string | null>(null)

  const currentName = name ?? map?.name ?? ''
  const currentMapType = mapType ?? map?.type ?? 'world'
  const currentNotes = notes ?? map?.notes ?? ''

  async function handleSave() {
    if (!currentName.trim()) {
      Alert.alert('Name required', 'Please give this map a name.')
      return
    }
    try {
      await updateMap.mutateAsync({
        id: mapId,
        input: {
          name: currentName.trim(),
          type: currentMapType,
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
      'Delete Map',
      'Are you sure you want to delete this map? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMap.mutateAsync({ id: mapId, campaignId: id })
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
          Edit Map
        </Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        style={styles.fill}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Name */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            Name *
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
            placeholder="Map name"
            placeholderTextColor={c.textFaint}
            value={currentName}
            onChangeText={setName}
            maxLength={100}
          />
        </View>

        {/* Map Type */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            Type
          </Text>
          <View style={styles.typeRow}>
            {MAP_TYPES.map((t) => {
              const selected = currentMapType === t.value
              return (
                <TouchableOpacity
                  key={t.value}
                  style={[
                    styles.typeOption,
                    selected
                      ? { backgroundColor: c.primary, borderColor: c.primary, borderRadius: b.md }
                      : { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md },
                  ]}
                  onPress={() => setMapType(t.value)}
                >
                  <Ionicons
                    name={t.icon}
                    size={18}
                    color={selected ? '#fff' : c.textMuted}
                  />
                  <Text
                    style={[
                      styles.typeOptionText,
                      { color: selected ? '#fff' : c.textMuted, fontFamily: theme.fonts.btn.family },
                    ]}
                  >
                    {t.label}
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
            placeholder="Notes about this map…"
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
            { backgroundColor: updateMap.isPending ? c.primary + '66' : c.primary, borderRadius: b.md },
          ]}
          onPress={handleSave}
          disabled={updateMap.isPending}
        >
          {updateMap.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={[styles.submitText, { fontFamily: theme.fonts.btn.family }]}>Save Changes</Text>
          )}
        </TouchableOpacity>

        {/* Delete */}
        <TouchableOpacity
          style={[styles.dangerBtn, { borderColor: c.danger + '88', borderRadius: b.md }]}
          onPress={handleDelete}
          disabled={deleteMap.isPending}
        >
          <Text style={[styles.dangerText, { color: c.danger, fontFamily: theme.fonts.btn.family }]}>
            Delete Map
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
  typeRow: { flexDirection: 'row', gap: 8 },
  typeOption: { flex: 1, paddingVertical: 12, alignItems: 'center', borderWidth: 1, gap: 4 },
  typeOptionText: { fontSize: 12, fontWeight: '700' },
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
