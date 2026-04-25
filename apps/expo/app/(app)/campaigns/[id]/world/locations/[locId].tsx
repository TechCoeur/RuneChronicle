import { useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCampaign, useDeleteLocation, useLocations, useUpdateLocation, useUploadLocationImage } from '@runechronicle/api'
import type { Location } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { useUserRole } from '@/hooks/useUserRole'
import { SPACING } from '@/constants/designTokens'
import { generateLocationImageUrl, readLocationMeta, writeLocationMeta } from '@/utils/locationMeta'

const SIZE_OPTIONS = ['Tiny', 'Small', 'Medium', 'Large', 'Huge']
const DANGER_OPTIONS = ['Safe', 'Low', 'Moderate', 'High', 'Deadly']

export default function LocationDetailScreen() {
  const { id, locId } = useLocalSearchParams<{ id: string; locId: string }>()
  const { data: campaign } = useCampaign(id)
  const { data: locations, isLoading } = useLocations(id)
  const updateLocation = useUpdateLocation()
  const deleteLocation = useDeleteLocation()
  const uploadLocationImage = useUploadLocationImage()
  const { theme } = useTheme()
  const { isDM, isLoading: isLoadingRole } = useUserRole(id)

  useEffect(() => {
    if (!isLoadingRole && !isDM) router.back()
  }, [isDM, isLoadingRole])
  const c = theme.colors
  const b = theme.borders
  const { width } = useWindowDimensions()
  const isDesktop = Platform.OS === 'web' && width >= 1200

  const location = useMemo(() => locations?.find((loc: Location) => loc.id === locId), [locations, locId])

  const [hydrated, setHydrated] = useState(false)
  const [name, setName] = useState('')
  const [type, setType] = useState('')
  const [description, setDescription] = useState('')
  const [notesText, setNotesText] = useState('')
  const [region, setRegion] = useState('')
  const [size, setSize] = useState('Medium')
  const [dangerLevel, setDangerLevel] = useState('Moderate')
  const [environment, setEnvironment] = useState('')
  const [population, setPopulation] = useState('')
  const [isRevealed, setIsRevealed] = useState(false)
  const [connections, setConnections] = useState<string[]>([])
  const [connectionSearch, setConnectionSearch] = useState('')
  const [showConnectionPicker, setShowConnectionPicker] = useState(false)
  const [imageUri, setImageUri] = useState<string | null>(null)
  const [imageFilename, setImageFilename] = useState<string | null>(null)
  const [generatedImage, setGeneratedImage] = useState('')
  const [imagePrompt, setImagePrompt] = useState('')
  const [applyUploadedImage, setApplyUploadedImage] = useState(true)
  const [applyGeneratedImage, setApplyGeneratedImage] = useState(true)

  useEffect(() => {
    if (!location || hydrated) return
    const parsed = readLocationMeta(location)
    setName(location.name)
    setType(location.type ?? '')
    setDescription(location.description ?? '')
    setNotesText(parsed.notesText ?? '')
    setRegion(parsed.meta.region ?? '')
    setSize(parsed.meta.size ?? 'Medium')
    setDangerLevel(parsed.meta.danger_level ?? 'Moderate')
    setEnvironment(parsed.meta.environment ?? '')
    setPopulation(parsed.meta.population ?? '')
    setIsRevealed(location.is_revealed)
    setConnections(parsed.meta.connections ?? [])
    setGeneratedImage(parsed.meta.image_url ?? '')
    setHydrated(true)
  }, [location, hydrated])

  const availableLocations = useMemo(() => {
    const q = connectionSearch.trim().toLowerCase()
    return (locations ?? []).filter(
      (loc: Location) =>
        loc.id !== locId &&
        !connections.includes(loc.id) &&
        (!q || loc.name.toLowerCase().includes(q))
    )
  }, [locations, locId, connections, connectionSearch])

  function addConnection(locationId: string) {
    if (!locationId || connections.includes(locationId)) return
    setConnections((prev) => [...prev, locationId])
    setConnectionSearch('')
    setShowConnectionPicker(false)
  }

  function removeConnection(index: number) {
    setConnections((prev) => prev.filter((_, i) => i !== index))
  }

  function getLocationName(id: string): string {
    return (locations ?? []).find((loc: Location) => loc.id === id)?.name ?? id
  }

  function cycleOption(current: string, options: string[], setter: (next: string) => void) {
    const idx = options.findIndex((option) => option === current)
    setter(options[(idx + 1) % options.length])
  }

  async function handlePickImage() {
    const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!permResult.granted) {
      Alert.alert('Permission required', 'Please allow access to your photo library.')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.9,
    })
    if (result.canceled || !result.assets[0]) return
    const asset = result.assets[0]
    setImageUri(asset.uri)
    setImageFilename(asset.fileName ?? `location-${Date.now()}.jpg`)
    if (applyUploadedImage) setGeneratedImage('')
  }

  function handleGenerateImage() {
    const base = imagePrompt.trim() || `${name} ${type} ${region}`
    const generated = generateLocationImageUrl(base || `location-${Date.now()}`)
    setGeneratedImage(generated)
    if (applyGeneratedImage) {
      setImageUri(null)
      setImageFilename(null)
    }
  }

  async function handleSave() {
    if (!location) return
    if (!name.trim()) {
      Alert.alert('Name required', 'Please give this location a name.')
      return
    }
    try {
      let finalImageUrl = applyGeneratedImage ? generatedImage : ''
      if (imageUri && imageFilename && applyUploadedImage) {
        finalImageUrl = await uploadLocationImage.mutateAsync({
          campaignId: id,
          locationId: location.id,
          uri: imageUri,
          filename: imageFilename,
        })
      }

      await updateLocation.mutateAsync({
        id: location.id,
        input: {
          name: name.trim(),
          type: type.trim() || undefined,
          description: description.trim() || undefined,
          is_revealed: isRevealed,
          notes: writeLocationMeta(
            {
              image_url: finalImageUrl || undefined,
              map_preview_url: finalImageUrl || undefined,
              region: region.trim() || undefined,
              size,
              danger_level: dangerLevel,
              environment: environment.trim() || undefined,
              population: population.trim() || undefined,
              key_features: readLocationMeta(location).meta.key_features ?? [],
              connections: connections.filter(Boolean),
              related_npc_ids: readLocationMeta(location).meta.related_npc_ids ?? [],
            },
            notesText.trim()
          ),
        },
      })

      Alert.alert('Saved', 'Location updated successfully.')
      router.replace(`/(app)/campaigns/${id}/world/locations`)
    } catch (err) {
      Alert.alert('Save failed', (err as Error).message)
    }
  }

  function handleDelete() {
    if (!location) return
    const message = `Delete "${location.name}"? This cannot be undone.`
    Alert.alert('Delete Location', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteLocation.mutateAsync({ id: location.id, campaignId: id })
            router.replace(`/(app)/campaigns/${id}/world/locations`)
          } catch (err) {
            Alert.alert('Delete failed', (err as Error).message)
          }
        },
      },
    ])
  }

  if (isLoading || !hydrated || !location) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.primary} />
      </View>
    )
  }

  const selectedImage = imageUri || generatedImage || generateLocationImageUrl(`${campaign?.name ?? 'campaign'}-${name || 'location'}`)
  const isSaving = updateLocation.isPending || uploadLocationImage.isPending

  return (
    <KeyboardAvoidingView style={[styles.flex, { backgroundColor: c.bg }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={[styles.container, { paddingTop: isDesktop ? 20 : 12 }]} showsVerticalScrollIndicator={false}>
        <View style={[styles.headerRow, !isDesktop && styles.headerStack]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.crumb, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Campaigns {'>'} {campaign?.name ?? 'Campaign'} {'>'} Locations</Text>
            <Text style={[styles.title, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Edit Location</Text>
            <Text style={[styles.subTitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Update details, visibility, and imagery for this location.</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={[styles.actionBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={() => router.back()}>
              <Text style={[styles.actionText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: c.primary, borderRadius: b.md }]} onPress={handleSave} disabled={isSaving}>
              {isSaving ? <ActivityIndicator color="#fff" size="small" /> : <Text style={[styles.saveText, { fontFamily: theme.fonts.btn.family }]}>Save Changes</Text>}
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.layout, !isDesktop && styles.layoutMobile]}>
          <View style={[styles.mainCol, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
            <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Basic Information</Text>

            <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Location Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Castle Ravenloft"
              placeholderTextColor={c.textFaint}
              style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]}
            />

            <View style={[styles.twoCol, !isDesktop && styles.headerStack]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Type</Text>
                <TextInput
                  value={type}
                  onChangeText={setType}
                  placeholder="Fortress, Settlement, Dungeon..."
                  placeholderTextColor={c.textFaint}
                  style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Region</Text>
                <TextInput
                  value={region}
                  onChangeText={setRegion}
                  placeholder="Barovia"
                  placeholderTextColor={c.textFaint}
                  style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]}
                />
              </View>
            </View>

            <View style={[styles.twoCol, !isDesktop && styles.headerStack]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Size</Text>
                <TouchableOpacity style={[styles.inputBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]} onPress={() => cycleOption(size, SIZE_OPTIONS, setSize)}>
                  <Text style={[styles.inputBtnText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{size}</Text>
                  <Ionicons name="chevron-down" size={14} color={c.textMuted} />
                </TouchableOpacity>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Danger Level</Text>
                <TouchableOpacity style={[styles.inputBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]} onPress={() => cycleOption(dangerLevel, DANGER_OPTIONS, setDangerLevel)}>
                  <Text style={[styles.inputBtnText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{dangerLevel}</Text>
                  <Ionicons name="chevron-down" size={14} color={c.textMuted} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.twoCol, !isDesktop && styles.headerStack]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Environment</Text>
                <TextInput
                  value={environment}
                  onChangeText={setEnvironment}
                  placeholder="Mountain, Gothic..."
                  placeholderTextColor={c.textFaint}
                  style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Population</Text>
                <TextInput
                  value={population}
                  onChangeText={setPopulation}
                  placeholder="Varies"
                  placeholderTextColor={c.textFaint}
                  style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]}
                />
              </View>
            </View>

            <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
              placeholder="Describe this location..."
              placeholderTextColor={c.textFaint}
              style={[styles.textarea, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]}
            />

            <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>GM Notes</Text>
            <TextInput
              value={notesText}
              onChangeText={setNotesText}
              multiline
              textAlignVertical="top"
              placeholder="Hidden notes for this location..."
              placeholderTextColor={c.textFaint}
              style={[styles.textarea, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]}
            />

            <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Connections</Text>
            {connections.length > 0 && (
              <View style={[styles.connectionList, { marginBottom: 8 }]}>
                {connections.map((connId, idx) => (
                  <View key={`${connId}-${idx}`} style={[styles.connectionChip, { borderColor: c.border, borderRadius: b.full, backgroundColor: c.bg }]}>
                    <Ionicons name="link-outline" size={12} color={c.textMuted} />
                    <Text style={[styles.connectionChipText, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>{getLocationName(connId)}</Text>
                    <TouchableOpacity onPress={() => removeConnection(idx)} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                      <Ionicons name="close-circle" size={15} color={c.textMuted} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
            <View style={[styles.connectionInputRow, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]}>
              <TextInput
                value={connectionSearch}
                onChangeText={(v) => { setConnectionSearch(v); setShowConnectionPicker(true) }}
                onFocus={() => setShowConnectionPicker(true)}
                placeholder="Search locations to connect…"
                placeholderTextColor={c.textFaint}
                style={[styles.connectionInput, { color: c.text, fontFamily: theme.fonts.body.family }]}
              />
              {showConnectionPicker && (
                <TouchableOpacity
                  style={[styles.connectionAddBtn, { backgroundColor: c.border, borderRadius: b.sm }]}
                  onPress={() => { setShowConnectionPicker(false); setConnectionSearch('') }}
                >
                  <Ionicons name="close" size={16} color={c.textMuted} />
                </TouchableOpacity>
              )}
            </View>
            {showConnectionPicker && (
              <View style={[styles.pickerDropdown, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.surface }]}>
                {availableLocations.length === 0 ? (
                  <Text style={[styles.pickerEmpty, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                    {connectionSearch ? 'No matching locations' : 'No other locations available'}
                  </Text>
                ) : (
                  availableLocations.map((loc: Location) => (
                    <TouchableOpacity
                      key={loc.id}
                      style={[styles.pickerRow, { borderBottomColor: c.border }]}
                      onPress={() => addConnection(loc.id)}
                    >
                      <Ionicons name="location-outline" size={14} color={c.textMuted} />
                      <Text style={[styles.pickerRowText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{loc.name}</Text>
                      {loc.type ? <Text style={[styles.pickerRowSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>{loc.type}</Text> : null}
                    </TouchableOpacity>
                  ))
                )}
              </View>
            )}

            <View style={[styles.switchRow, { borderColor: c.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.switchTitle, { color: c.text, fontFamily: theme.fonts.body.family }]}>Revealed to players</Text>
                <Text style={[styles.switchHint, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Toggle whether players can view this location.</Text>
              </View>
              <Switch value={isRevealed} onValueChange={setIsRevealed} trackColor={{ false: c.border, true: c.primary + '88' }} thumbColor={isRevealed ? c.primary : c.textMuted} />
            </View>
          </View>

          <View style={[styles.sideCol, !isDesktop && styles.sideColMobile]}>
            <View style={[styles.sideCard, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Location Image</Text>
              <Image source={{ uri: selectedImage }} style={styles.imagePreview} />
              <View style={styles.sideActions}>
                <TouchableOpacity style={[styles.sideBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={handlePickImage}>
                  <Ionicons name="cloud-upload-outline" size={14} color={c.textMuted} />
                  <Text style={[styles.sideBtnText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Upload Image</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.sideBtn, { borderColor: c.primary + '66', borderRadius: b.md }]} onPress={handleGenerateImage}>
                  <Ionicons name="sparkles-outline" size={14} color={c.primary} />
                  <Text style={[styles.sideBtnText, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>Generate Image</Text>
                </TouchableOpacity>
              </View>
              <TextInput
                value={imagePrompt}
                onChangeText={setImagePrompt}
                placeholder="Prompt for generated image..."
                placeholderTextColor={c.textFaint}
                style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]}
              />
              <View style={styles.toggleRow}>
                <Text style={[styles.toggleText, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Apply uploaded image</Text>
                <Switch value={applyUploadedImage} onValueChange={setApplyUploadedImage} trackColor={{ false: c.border, true: c.primary + '88' }} thumbColor={applyUploadedImage ? c.primary : c.textMuted} />
              </View>
              <View style={styles.toggleRow}>
                <Text style={[styles.toggleText, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Apply generated image</Text>
                <Switch value={applyGeneratedImage} onValueChange={setApplyGeneratedImage} trackColor={{ false: c.border, true: c.primary + '88' }} thumbColor={applyGeneratedImage ? c.primary : c.textMuted} />
              </View>
            </View>

            <TouchableOpacity style={[styles.deleteBtn, { borderColor: c.danger + '66', borderRadius: b.md }]} onPress={handleDelete} disabled={deleteLocation.isPending}>
              {deleteLocation.isPending ? <ActivityIndicator color={c.danger} size="small" /> : (
                <>
                  <Ionicons name="trash-outline" size={14} color={c.danger} />
                  <Text style={[styles.deleteText, { color: c.danger, fontFamily: theme.fonts.btn.family }]}>Delete Location</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxxl, gap: SPACING.md },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  headerStack: { flexDirection: 'column', alignItems: 'stretch' },
  crumb: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 },
  title: { fontSize: 42, fontWeight: '800' },
  subTitle: { marginTop: 4, fontSize: 14, lineHeight: 20 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  actionBtn: { borderWidth: 1, minWidth: 110, height: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.md },
  actionText: { fontSize: 12, fontWeight: '700' },
  saveBtn: { minWidth: 130, height: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.md },
  saveText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  layout: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  layoutMobile: { flexDirection: 'column' },
  mainCol: { flex: 1, borderWidth: 1, padding: SPACING.md, gap: 8 },
  sideCol: { width: 360, gap: SPACING.md },
  sideColMobile: { width: '100%' },
  sideCard: { borderWidth: 1, padding: SPACING.md, gap: 8 },
  sectionTitle: { fontSize: 30, fontWeight: '800' },
  label: { fontSize: 11, marginTop: 4, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 },
  input: { borderWidth: 1, height: 42, paddingHorizontal: 12, fontSize: 14, marginBottom: 8 },
  inputBtn: { borderWidth: 1, height: 42, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  inputBtnText: { fontSize: 14 },
  twoCol: { flexDirection: 'row', gap: SPACING.sm },
  textarea: { borderWidth: 1, minHeight: 110, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, marginBottom: 8 },
  switchRow: { borderWidth: 1, marginTop: 6, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  switchTitle: { fontSize: 13, fontWeight: '600' },
  switchHint: { fontSize: 11, marginTop: 2 },
  imagePreview: { width: '100%', height: 190, borderRadius: 10, resizeMode: 'cover' },
  sideActions: { gap: 8 },
  sideBtn: { borderWidth: 1, height: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  sideBtnText: { fontSize: 12, fontWeight: '700' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  toggleText: { fontSize: 11 },
  deleteBtn: { borderWidth: 1, minHeight: 42, paddingHorizontal: SPACING.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  deleteText: { fontSize: 12, fontWeight: '700' },
  connectionInputRow: { borderWidth: 1, height: 42, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, overflow: 'hidden' },
  connectionInput: { flex: 1, fontSize: 14 },
  connectionAddBtn: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  connectionList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  connectionChip: { borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5 },
  connectionChipText: { fontSize: 13, flexShrink: 1 },
  pickerDropdown: { borderWidth: 1, marginTop: 2, marginBottom: 8, maxHeight: 220, overflow: 'hidden' },
  pickerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  pickerRowText: { flex: 1, fontSize: 14 },
  pickerRowSub: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 },
  pickerEmpty: { paddingHorizontal: 12, paddingVertical: 14, fontSize: 13 },
})
