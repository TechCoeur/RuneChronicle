import { useMemo, useState } from 'react'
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
import { useCampaign, useCreateFaction, useUpdateFaction, useUploadFactionImage } from '@runechronicle/api'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'
import { generateFactionImageUrl, writeFactionMeta } from '@/utils/factionMeta'

const INFLUENCE_OPTIONS = ['Low', 'Moderate', 'High', 'Very High']
const RESOURCE_LEVELS = ['Low', 'Moderate', 'High', 'Very High']

export default function NewFactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: campaign } = useCampaign(id)
  const createFaction = useCreateFaction()
  const updateFaction = useUpdateFaction()
  const uploadFactionImage = useUploadFactionImage()
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { width } = useWindowDimensions()
  const isDesktop = Platform.OS === 'web' && width >= 1200

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [alignment, setAlignment] = useState('')
  const [type, setType] = useState('')
  const [region, setRegion] = useState('')
  const [notesText, setNotesText] = useState('')
  const [influence, setInfluence] = useState('Moderate')
  const [military, setMilitary] = useState('Moderate')
  const [political, setPolitical] = useState('Moderate')
  const [wealth, setWealth] = useState('Moderate')
  const [magic, setMagic] = useState('Moderate')
  const [support, setSupport] = useState('Moderate')
  const [allies, setAllies] = useState('0')
  const [enemies, setEnemies] = useState('0')
  const [neutral, setNeutral] = useState('0')
  const [isRevealed, setIsRevealed] = useState(false)

  const [imageUri, setImageUri] = useState<string | null>(null)
  const [imageFilename, setImageFilename] = useState<string | null>(null)
  const [generatedImage, setGeneratedImage] = useState('')
  const [imagePrompt, setImagePrompt] = useState('')
  const [applyUploadedImage, setApplyUploadedImage] = useState(true)
  const [applyGeneratedImage, setApplyGeneratedImage] = useState(true)

  const selectedImage = imageUri || generatedImage || generateFactionImageUrl(`${campaign?.name ?? 'campaign'}-${name || 'new-faction'}`)
  const isSaving = createFaction.isPending || updateFaction.isPending || uploadFactionImage.isPending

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
    setImageFilename(asset.fileName ?? `faction-${Date.now()}.jpg`)
    if (applyUploadedImage) setGeneratedImage('')
  }

  function handleGenerateImage() {
    const base = imagePrompt.trim() || `${name} ${alignment} ${region}`
    const generated = generateFactionImageUrl(base || `faction-${Date.now()}`)
    setGeneratedImage(generated)
    if (applyGeneratedImage) {
      setImageUri(null)
      setImageFilename(null)
    }
  }

  async function handleCreate() {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please give this faction a name.')
      return
    }
    try {
      const created = await createFaction.mutateAsync({
        campaign_id: id,
        name: name.trim(),
        description: description.trim() || undefined,
        alignment: alignment.trim() || undefined,
        is_revealed: isRevealed,
      })

      let finalImageUrl = applyGeneratedImage ? generatedImage : ''
      if (imageUri && imageFilename && applyUploadedImage) {
        finalImageUrl = await uploadFactionImage.mutateAsync({
          campaignId: id,
          factionId: created.id,
          uri: imageUri,
          filename: imageFilename,
        })
      }

      await updateFaction.mutateAsync({
        id: created.id,
        input: {
          notes: writeFactionMeta(
            {
              image_url: finalImageUrl || undefined,
              type: type.trim() || undefined,
              region: region.trim() || undefined,
              influence,
              allies: parseInt(allies, 10) || 0,
              enemies: parseInt(enemies, 10) || 0,
              neutral: parseInt(neutral, 10) || 0,
              resources: { military, political, wealth, magic, support },
            },
            notesText.trim()
          ),
        },
      })

      router.replace(`/(app)/campaigns/${id}/world/factions`)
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
            <Text style={[styles.crumb, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Campaigns {'>'} {heading} {'>'} Factions</Text>
            <Text style={[styles.title, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Add Faction</Text>
            <Text style={[styles.subTitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Create a new faction and define its influence and resources.</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={[styles.actionBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={() => router.back()}>
              <Text style={[styles.actionText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: c.primary, borderRadius: b.md }]} onPress={handleCreate} disabled={isSaving}>
              {isSaving ? <ActivityIndicator color="#fff" size="small" /> : <Text style={[styles.saveText, { fontFamily: theme.fonts.btn.family }]}>Create Faction</Text>}
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.layout, !isDesktop && styles.layoutMobile]}>
          <View style={[styles.mainCol, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
            <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Basic Information</Text>

            <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Faction Name *</Text>
            <TextInput value={name} onChangeText={setName} placeholder="e.g. House Zarovich" placeholderTextColor={c.textFaint} style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />

            <View style={[styles.twoCol, !isDesktop && styles.headerStack]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Type</Text>
                <TextInput value={type} onChangeText={setType} placeholder="Nobility, Religious, Order..." placeholderTextColor={c.textFaint} style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Region</Text>
                <TextInput value={region} onChangeText={setRegion} placeholder="Barovia" placeholderTextColor={c.textFaint} style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />
              </View>
            </View>

            <View style={[styles.twoCol, !isDesktop && styles.headerStack]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Alignment</Text>
                <TextInput value={alignment} onChangeText={setAlignment} placeholder="Lawful Evil" placeholderTextColor={c.textFaint} style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Influence</Text>
                <TouchableOpacity style={[styles.inputBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]} onPress={() => cycleOption(influence, INFLUENCE_OPTIONS, setInfluence)}>
                  <Text style={[styles.inputBtnText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{influence}</Text>
                  <Ionicons name="chevron-down" size={14} color={c.textMuted} />
                </TouchableOpacity>
              </View>
            </View>

            <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Description</Text>
            <TextInput value={description} onChangeText={setDescription} multiline textAlignVertical="top" placeholder="Describe this faction..." placeholderTextColor={c.textFaint} style={[styles.textarea, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />

            <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Notes</Text>
            <TextInput value={notesText} onChangeText={setNotesText} multiline textAlignVertical="top" placeholder="Secret notes and lore..." placeholderTextColor={c.textFaint} style={[styles.textarea, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />

            <View style={[styles.switchRow, { borderColor: c.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.switchTitle, { color: c.text, fontFamily: theme.fonts.body.family }]}>Revealed to players</Text>
                <Text style={[styles.switchHint, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Toggle whether players can view this faction.</Text>
              </View>
              <Switch value={isRevealed} onValueChange={setIsRevealed} trackColor={{ false: c.border, true: c.primary + '88' }} thumbColor={isRevealed ? c.primary : c.textMuted} />
            </View>
          </View>

          <View style={[styles.sideCol, !isDesktop && styles.sideColMobile]}>
            <View style={[styles.sideCard, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Faction Image</Text>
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
              <TextInput value={imagePrompt} onChangeText={setImagePrompt} placeholder="Prompt for generated image..." placeholderTextColor={c.textFaint} style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />
              <View style={styles.toggleRow}>
                <Text style={[styles.toggleText, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Apply uploaded image</Text>
                <Switch value={applyUploadedImage} onValueChange={setApplyUploadedImage} trackColor={{ false: c.border, true: c.primary + '88' }} thumbColor={applyUploadedImage ? c.primary : c.textMuted} />
              </View>
              <View style={styles.toggleRow}>
                <Text style={[styles.toggleText, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Apply generated image</Text>
                <Switch value={applyGeneratedImage} onValueChange={setApplyGeneratedImage} trackColor={{ false: c.border, true: c.primary + '88' }} thumbColor={applyGeneratedImage ? c.primary : c.textMuted} />
              </View>
            </View>

            <View style={[styles.sideCard, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Resource Levels</Text>
              {([
                ['Military', military, setMilitary],
                ['Political', political, setPolitical],
                ['Wealth', wealth, setWealth],
                ['Magic', magic, setMagic],
                ['Support', support, setSupport],
              ] as Array<[string, string, (next: string) => void]>).map(([label, value, setter]) => (
                <TouchableOpacity key={label} style={[styles.inputBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]} onPress={() => cycleOption(value as string, RESOURCE_LEVELS, setter as (next: string) => void)}>
                  <Text style={[styles.inputBtnText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{label}: {value}</Text>
                  <Ionicons name="chevron-forward" size={14} color={c.textMuted} />
                </TouchableOpacity>
              ))}
              <View style={styles.twoCol}>
                <TextInput value={allies} onChangeText={setAllies} keyboardType="number-pad" placeholder="Allies" placeholderTextColor={c.textFaint} style={[styles.input, { flex: 1, color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />
                <TextInput value={enemies} onChangeText={setEnemies} keyboardType="number-pad" placeholder="Enemies" placeholderTextColor={c.textFaint} style={[styles.input, { flex: 1, color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />
                <TextInput value={neutral} onChangeText={setNeutral} keyboardType="number-pad" placeholder="Neutral" placeholderTextColor={c.textFaint} style={[styles.input, { flex: 1, color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />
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
  sectionTitle: { fontSize: 28, fontWeight: '800' },
  label: { fontSize: 11, marginTop: 4, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 },
  input: { borderWidth: 1, height: 42, paddingHorizontal: 12, fontSize: 14, marginBottom: 8 },
  inputBtn: { borderWidth: 1, height: 42, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  inputBtnText: { fontSize: 14 },
  twoCol: { flexDirection: 'row', gap: SPACING.sm },
  textarea: { borderWidth: 1, minHeight: 110, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, marginBottom: 8 },
  switchRow: { borderWidth: 1, marginTop: 6, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  switchTitle: { fontSize: 13, fontWeight: '600' },
  switchHint: { fontSize: 11, marginTop: 2 },
  imagePreview: { width: '100%', height: 180, borderRadius: 10, resizeMode: 'cover' },
  sideActions: { gap: 8 },
  sideBtn: { borderWidth: 1, height: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  sideBtnText: { fontSize: 12, fontWeight: '700' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  toggleText: { fontSize: 11 },
})
