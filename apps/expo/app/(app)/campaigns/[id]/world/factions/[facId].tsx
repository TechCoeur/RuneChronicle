import { useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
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
import {
  useAddFactionMember,
  useCampaign,
  useCharacters,
  useDeleteFaction,
  useFactionMembers,
  useFactions,
  useRemoveFactionMember,
  useUpdateFaction,
  useUploadFactionImage,
} from '@runechronicle/api'
import type { CharacterWithPlayer, Faction } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'
import { generateFactionImageUrl, readFactionMeta, writeFactionMeta } from '@/utils/factionMeta'

const INFLUENCE_OPTIONS = ['Low', 'Moderate', 'High', 'Very High']
const RESOURCE_LEVELS = ['Low', 'Moderate', 'High', 'Very High']

export default function FactionEditScreen() {
  const { id, facId } = useLocalSearchParams<{ id: string; facId: string }>()
  const { data: campaign } = useCampaign(id)
  const { data: factions, isLoading } = useFactions(id)
  const { data: characters = [] } = useCharacters(id)
  const updateFaction = useUpdateFaction()
  const deleteFaction = useDeleteFaction()
  const { data: factionMembers = [] } = useFactionMembers(facId)
  const addFactionMember = useAddFactionMember()
  const removeFactionMember = useRemoveFactionMember()
  const uploadFactionImage = useUploadFactionImage()
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { width } = useWindowDimensions()
  const isDesktop = Platform.OS === 'web' && width >= 1200

  const faction = useMemo(() => factions?.find((f: Faction) => f.id === facId), [factions, facId])
  const [hydrated, setHydrated] = useState(false)
  const [showMemberModal, setShowMemberModal] = useState(false)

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

  useEffect(() => {
    if (!faction || hydrated) return
    const parsed = readFactionMeta(faction)
    setName(faction.name)
    setDescription(faction.description ?? '')
    setAlignment(faction.alignment ?? '')
    setType(parsed.meta.type ?? '')
    setRegion(parsed.meta.region ?? '')
    setNotesText(parsed.notesText ?? '')
    setInfluence(parsed.meta.influence ?? 'Moderate')
    setMilitary(parsed.meta.resources?.military ?? 'Moderate')
    setPolitical(parsed.meta.resources?.political ?? 'Moderate')
    setWealth(parsed.meta.resources?.wealth ?? 'Moderate')
    setMagic(parsed.meta.resources?.magic ?? 'Moderate')
    setSupport(parsed.meta.resources?.support ?? 'Moderate')
    setAllies(String(parsed.meta.allies ?? 0))
    setEnemies(String(parsed.meta.enemies ?? 0))
    setNeutral(String(parsed.meta.neutral ?? 0))
    setIsRevealed(faction.is_revealed)
    setGeneratedImage(parsed.meta.image_url ?? '')
    setHydrated(true)
  }, [faction, hydrated])

  const existingMemberIds = useMemo(() => new Set(factionMembers.map((m) => m.character_id)), [factionMembers])
  const assignableCharacters = useMemo(
    () => (characters as CharacterWithPlayer[]).filter((ch) => !existingMemberIds.has(ch.id)),
    [characters, existingMemberIds]
  )
  const memberCharacters = useMemo(
    () => (characters as CharacterWithPlayer[]).filter((ch) => existingMemberIds.has(ch.id)),
    [characters, existingMemberIds]
  )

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

  async function handleSave() {
    if (!faction) return
    if (!name.trim()) {
      Alert.alert('Name required', 'Please give this faction a name.')
      return
    }
    try {
      let finalImageUrl = applyGeneratedImage ? generatedImage : ''
      if (imageUri && imageFilename && applyUploadedImage) {
        finalImageUrl = await uploadFactionImage.mutateAsync({
          campaignId: id,
          factionId: faction.id,
          uri: imageUri,
          filename: imageFilename,
        })
      }

      await updateFaction.mutateAsync({
        id: faction.id,
        input: {
          name: name.trim(),
          description: description.trim() || undefined,
          alignment: alignment.trim() || undefined,
          is_revealed: isRevealed,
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
              member_character_ids: memberCharacters.map((m) => m.id),
            },
            notesText.trim()
          ),
        },
      })
      Alert.alert('Saved', 'Faction updated successfully.')
      router.replace(`/(app)/campaigns/${id}/world/factions`)
    } catch (err) {
      Alert.alert('Save failed', (err as Error).message)
    }
  }

  function handleDelete() {
    if (!faction) return
    Alert.alert('Delete Faction', `Delete "${faction.name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteFaction.mutateAsync({ id: faction.id, campaignId: id })
            router.replace(`/(app)/campaigns/${id}/world/factions`)
          } catch (err) {
            Alert.alert('Delete failed', (err as Error).message)
          }
        },
      },
    ])
  }

  async function handleAddMember(characterId: string) {
    try {
      await addFactionMember.mutateAsync({ faction_id: facId, character_id: characterId })
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  async function handleRemoveMember(characterId: string) {
    const target = factionMembers.find((m) => m.character_id === characterId)
    if (!target) return
    try {
      await removeFactionMember.mutateAsync({ id: target.id, factionId: facId })
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  if (isLoading || !faction || !hydrated) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.primary} />
      </View>
    )
  }

  const selectedImage = imageUri || generatedImage || generateFactionImageUrl(`${campaign?.name ?? 'campaign'}-${name || 'faction'}`)
  const isSaving = updateFaction.isPending || uploadFactionImage.isPending

  return (
    <KeyboardAvoidingView style={[styles.flex, { backgroundColor: c.bg }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={[styles.container, { paddingTop: isDesktop ? 20 : 12 }]} showsVerticalScrollIndicator={false}>
        <View style={[styles.headerRow, !isDesktop && styles.headerStack]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.crumb, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Campaigns {'>'} {campaign?.name ?? 'Campaign'} {'>'} Factions</Text>
            <Text style={[styles.title, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Edit Faction</Text>
            <Text style={[styles.subTitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Update faction profile, resources, and members.</Text>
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
            <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Faction Name *</Text>
            <TextInput value={name} onChangeText={setName} placeholder="Faction name" placeholderTextColor={c.textFaint} style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />

            <View style={[styles.twoCol, !isDesktop && styles.headerStack]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Type</Text>
                <TextInput value={type} onChangeText={setType} placeholder="Nobility, Religious..." placeholderTextColor={c.textFaint} style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />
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
            <TextInput value={notesText} onChangeText={setNotesText} multiline textAlignVertical="top" placeholder="Faction lore and secrets..." placeholderTextColor={c.textFaint} style={[styles.textarea, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />

            <View style={[styles.switchRow, { borderColor: c.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.switchTitle, { color: c.text, fontFamily: theme.fonts.body.family }]}>Revealed to players</Text>
                <Text style={[styles.switchHint, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Toggle faction visibility in player view.</Text>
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
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Members ({memberCharacters.length})</Text>
              {memberCharacters.map((member) => (
                <View key={member.id} style={styles.memberRow}>
                  <View style={[styles.memberAvatar, { borderColor: c.border, backgroundColor: c.primary + '22' }]}>
                    <Text style={[styles.memberAvatarText, { color: c.primary }]}>{member.name.slice(0, 2).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.memberName, { color: c.text }]}>{member.name}</Text>
                    <Text style={[styles.memberSub, { color: c.textMuted }]}>{member.class || member.race || 'Member'}</Text>
                  </View>
                  <TouchableOpacity onPress={() => handleRemoveMember(member.id)}>
                    <Ionicons name="close-circle-outline" size={18} color={c.danger} />
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity style={[styles.sideBtn, { borderColor: c.primary + '66', borderRadius: b.md }]} onPress={() => setShowMemberModal(true)}>
                <Ionicons name="add" size={14} color={c.primary} />
                <Text style={[styles.sideBtnText, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>Add Member</Text>
              </TouchableOpacity>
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

            <TouchableOpacity style={[styles.deleteBtn, { borderColor: c.danger + '66', borderRadius: b.md }]} onPress={handleDelete} disabled={deleteFaction.isPending}>
              {deleteFaction.isPending ? <ActivityIndicator color={c.danger} size="small" /> : (
                <>
                  <Ionicons name="trash-outline" size={14} color={c.danger} />
                  <Text style={[styles.deleteText, { color: c.danger, fontFamily: theme.fonts.btn.family }]}>Delete Faction</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal visible={showMemberModal} transparent animationType="slide" onRequestClose={() => setShowMemberModal(false)}>
        <View style={[styles.modalBackdrop, { backgroundColor: c.overlay }]}>
          <View style={[styles.modalCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Add Members</Text>
              <TouchableOpacity onPress={() => setShowMemberModal(false)}>
                <Ionicons name="close" size={20} color={c.textMuted} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
              {assignableCharacters.length === 0 ? (
                <Text style={[styles.memberSub, { color: c.textMuted }]}>No available characters to add.</Text>
              ) : assignableCharacters.map((char) => (
                <TouchableOpacity key={char.id} style={[styles.memberPickRow, { borderColor: c.border, borderRadius: b.md }]} onPress={() => handleAddMember(char.id)}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.memberName, { color: c.text }]}>{char.name}</Text>
                    <Text style={[styles.memberSub, { color: c.textMuted }]}>{char.class || char.race || 'Character'}</Text>
                  </View>
                  <Ionicons name="add-circle-outline" size={18} color={c.primary} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  memberRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  memberAvatar: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  memberAvatarText: { fontSize: 11, fontWeight: '800' },
  memberName: { fontSize: 13, fontWeight: '600' },
  memberSub: { fontSize: 11 },
  deleteBtn: { borderWidth: 1, minHeight: 42, paddingHorizontal: SPACING.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  deleteText: { fontSize: 12, fontWeight: '700' },
  modalBackdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.lg },
  modalCard: { width: '100%', maxWidth: 560, borderWidth: 1, padding: SPACING.md, gap: SPACING.sm },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { fontSize: 22, fontWeight: '800' },
  memberPickRow: { borderWidth: 1, minHeight: 44, paddingHorizontal: SPACING.md, marginBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
})
