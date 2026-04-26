import { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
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
import * as ImagePicker from 'expo-image-picker'
import { Ionicons } from '@expo/vector-icons'
import { useCreateMap, useUploadMapImage } from '@runechronicle/api'
import type { MapType } from '@runechronicle/types'
import { SPACING } from '@/constants/designTokens'
import { useTheme } from '@/hooks/useTheme'

const MAP_TYPES: { value: MapType; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { value: 'world', label: 'World', icon: 'globe-outline' },
  { value: 'regional', label: 'Regional', icon: 'map-outline' },
  { value: 'dungeon', label: 'Dungeon', icon: 'grid-outline' },
]

export default function NewMapScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { id } = useLocalSearchParams<{ id: string }>()
  const createMap = useCreateMap()
  const uploadMapImage = useUploadMapImage()

  const [name, setName] = useState('')
  const [mapType, setMapType] = useState<MapType>('world')
  const [notes, setNotes] = useState('')
  const [imageUri, setImageUri] = useState<string | null>(null)
  const [imageFilename, setImageFilename] = useState<string | null>(null)

  async function handlePickImage() {
    const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!permResult.granted) {
      Alert.alert('Permission required', 'Please allow access to your photo library.')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
    })
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0]
      setImageUri(asset.uri)
      const filename = asset.fileName ?? `map-${Date.now()}.jpg`
      setImageFilename(filename)
    }
  }

  async function handleCreate() {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please give this map a name.')
      return
    }
    try {
      let imageUrl: string | undefined
      if (imageUri && imageFilename) {
        imageUrl = await uploadMapImage.mutateAsync({
          campaignId: id,
          uri: imageUri,
          filename: imageFilename,
        })
      }
      await createMap.mutateAsync({
        campaign_id: id,
        name: name.trim(),
        type: mapType,
        image_url: imageUrl,
        notes: notes.trim() || undefined,
      })
      router.back()
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  const isSubmitting = createMap.isPending || uploadMapImage.isPending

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
          New Map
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
            placeholder="e.g. The Sword Coast"
            placeholderTextColor={c.textFaint}
            value={name}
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
              const selected = mapType === t.value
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

        {/* Image Picker */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            Map Image
          </Text>
          <TouchableOpacity
            style={[
              styles.imagePicker,
              { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg },
            ]}
            onPress={handlePickImage}
          >
            {imageUri ? (
              <View style={styles.imagePreviewWrap}>
                <Image
                  source={{ uri: imageUri }}
                  style={styles.imagePreview}
                  resizeMode="cover"
                />
                <Text style={[styles.changeImageText, { color: c.primary, fontFamily: theme.fonts.body.family }]}>
                  Tap to change image
                </Text>
              </View>
            ) : (
              <View style={styles.imagePickerEmpty}>
                <Ionicons name="image-outline" size={36} color={c.textFaint} />
                <Text style={[styles.imagePickerText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  Choose from Library
                </Text>
              </View>
            )}
          </TouchableOpacity>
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
            { backgroundColor: isSubmitting ? c.primary + '66' : c.primary, borderRadius: b.md },
          ]}
          onPress={handleCreate}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <View style={styles.submitLoadingRow}>
              <ActivityIndicator color="#fff" size="small" />
              <Text style={[styles.submitText, { fontFamily: theme.fonts.btn.family }]}>
                {uploadMapImage.isPending ? 'Uploading…' : 'Creating…'}
              </Text>
            </View>
          ) : (
            <Text style={[styles.submitText, { fontFamily: theme.fonts.btn.family }]}>Create Map</Text>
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
  typeRow: { flexDirection: 'row', gap: 8 },
  typeOption: { flex: 1, paddingVertical: 12, alignItems: 'center', borderWidth: 1, gap: 4 },
  typeOptionText: { fontSize: 12, fontWeight: '700' },
  imagePicker: {
    borderWidth: 1,
    borderStyle: 'dashed',
    minHeight: 120,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  imagePickerEmpty: { alignItems: 'center', gap: 8, paddingVertical: SPACING.lg },
  imagePickerText: { fontSize: 14 },
  imagePreviewWrap: { width: '100%', alignItems: 'center' },
  imagePreview: { width: '100%', height: 180 },
  changeImageText: { fontSize: 13, marginTop: 10, marginBottom: 8 },
  submitBtn: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
  },
  submitLoadingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  submitText: { color: '#fff', fontSize: 15, fontWeight: '800' },
})
