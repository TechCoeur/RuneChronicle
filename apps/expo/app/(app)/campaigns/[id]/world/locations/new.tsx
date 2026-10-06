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
import { useCampaign, useCreateLocation, useUpdateLocation, useUploadLocationImage } from '@runechronicle/api'
import { useTheme } from '@/hooks/useTheme'
import { useUserRole } from '@/hooks/useUserRole'
import { SPACING } from '@/constants/designTokens'
import { generateLocationImageUrl, writeLocationMeta } from '@/utils/locationMeta'

const SIZE_OPTIONS = ['Tiny', 'Small', 'Medium', 'Large', 'Huge']
const DANGER_OPTIONS = ['Safe', 'Low', 'Moderate', 'High', 'Deadly']

export default function NewLocationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: campaign } = useCampaign(id)
  const createLocation = useCreateLocation()
  const updateLocation = useUpdateLocation()
  const uploadLocationImage = useUploadLocationImage()
  const { theme } = useTheme()
  const { isDM, isLoading: isLoadingRole } = useUserRole(id)
  const c = theme.colors

  useEffect(() => {
    if (!isLoadingRole && !isDM) router.back()
  }, [isDM, isLoadingRole])
  const b = theme.borders
  const { width } = useWindowDimensions()
  const isDesktop = Platform.OS === 'web' && width >= 1200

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
  const [imageUri, setImageUri] = useState<string | null>(null)
  const [imageFilename, setImageFilename] = useState<string | null>(null)
  const [generatedImage, setGeneratedImage] = useState('')
  const [imagePrompt, setImagePrompt] = useState('')
  const [applyUploadedImage, setApplyUploadedImage] = useState(true)
  const [applyGeneratedImage, setApplyGeneratedImage] = useState(true)

  const selectedImage = imageUri || generatedImage || generateLocationImageUrl(`${campaign?.name ?? 'campaign'}-${name || 'new-location'}`)
  const isSaving = createLocation.isPending || updateLocation.isPending || uploadLocationImage.isPending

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

  function buildMeta(imageUrl?: string) {
    return writeLocationMeta(
      {
        image_url: imageUrl || undefined,
        map_preview_url: imageUrl || undefined,
        region: region.trim() || undefined,
        size,
        danger_level: dangerLevel,
        environment: environment.trim() || undefined,
        population: population.trim() || undefined,
        key_features: [],
        connections: [],
        related_npc_ids: [],
      },
      notesText.trim()
    )
  }

  async function handleCreate() {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please give this location a name.')
      return
    }
    try {
      // Determine the image URL for the initial create.
      // For uploaded images we don't have the URL yet (need locationId first),
      // so we pass the generated URL (or nothing) and update after upload.
      const initialImageUrl = (!imageUri && applyGeneratedImage) ? generatedImage : ''

      const created = await createLocation.mutateAsync({
        campaign_id: id,
        name: name.trim(),
        type: type.trim() || undefined,
        description: description.trim() || undefined,
        is_revealed: isRevealed,
        notes: buildMeta(initialImageUrl),
      })

      // Upload a user-selected image and patch the notes with its URL.
      if (imageUri && imageFilename && applyUploadedImage) {
        const uploadedUrl = await uploadLocationImage.mutateAsync({
          campaignId: id,
          locationId: created.id,
          uri: imageUri,
          filename: imageFilename,
        })
        await updateLocation.mutateAsync({
          id: created.id,
          input: { notes: buildMeta(uploadedUrl) },
        })
      }

      router.replace(`/(app)/campaigns/${id}/world/locations`)
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  const heading = useMemo(() => campaign?.name ?? 'Campaign', [campaign?.name])

  return (
    <KeyboardAvoidingView style={[styles.flex, { backgroundColor: c.bg }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={[styles.container, { paddingTop: isDesktop ? 20 : 12 }]} showsVerticalScrollIndicator={false}>
        <View style={[styles.headerRow, !isDesktop && styles.headerStack]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.crumb, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Campaigns {'>'} {heading} {'>'} Locations</Text>
            <Text style={[styles.title, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Add Location</Text>
            <Text style={[styles.subTitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Create a new location and set its details and visuals.</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={[styles.actionBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={() => router.back()}>
              <Text style={[styles.actionText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: c.primary, borderRadius: b.md }]} onPress={handleCreate} disabled={isSaving}>
              {isSaving ? <ActivityIndicator color="#fff" size="small" /> : <Text style={[styles.saveText, { fontFamily: theme.fonts.btn.family }]}>Create Location</Text>}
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
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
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
})
