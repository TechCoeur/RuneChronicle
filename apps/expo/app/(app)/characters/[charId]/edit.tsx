import { useState, useEffect, useCallback } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator, Switch, StyleSheet, Image,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { Ionicons } from '@expo/vector-icons'
import { useCharacter, useUpdateCharacter, useDeleteCharacter, useUploadCharacterImage } from '@runechronicle/api'
import type { CharacterType } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'
import {
  RACES, CLASSES, computeStats,
  type StatKey,
} from '@/constants/dnd5e'
import { OptionPickerModal, type PickerOption } from '@/components/OptionPickerModal'
import { generateCharacterAvatarFromPromptUrl, generateCharacterAvatarUrl } from '@/utils/avatar'

const STAT_KEYS: StatKey[] = ['str', 'dex', 'con', 'int', 'wis', 'cha']
const STAT_LABELS: Record<StatKey, string> = {
  str: 'STR', dex: 'DEX', con: 'CON', int: 'INT', wis: 'WIS', cha: 'CHA',
}
const ABILITY_COLORS: Record<StatKey, string> = {
  str: '#EF4444', dex: '#22C55E', con: '#F97316',
  int: '#3B82F6', wis: '#14B8A6', cha: '#A855F7',
}

const RACE_OPTIONS: PickerOption[] = RACES.map((r) => ({
  value: r.name, label: r.name, subtitle: r.traits, badge: r.bonusSummary,
}))
const CLASS_OPTIONS: PickerOption[] = CLASSES.map((c) => ({
  value: c.name, label: c.name, subtitle: c.description,
  badge: `d${c.hitDie}`, badgeColor: '#c9a84c',
}))

type StatsState = Record<StatKey, string>

function getMod(score: number): string {
  const m = Math.floor((score - 10) / 2)
  return m >= 0 ? `+${m}` : `${m}`
}

export default function EditCharacterScreen() {
  const { charId } = useLocalSearchParams<{ charId: string }>()
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const { data: character, isLoading } = useCharacter(charId)
  const updateCharacter = useUpdateCharacter()
  const deleteCharacter = useDeleteCharacter()
  const uploadCharacterImage = useUploadCharacterImage()

  const [type, setType] = useState<CharacterType>('pc')
  const [name, setName] = useState('')
  const [race, setRace] = useState('')
  const [charClass, setCharClass] = useState('')
  const [level, setLevel] = useState('1')
  const [hpMax, setHpMax] = useState('')
  const [hpCurrent, setHpCurrent] = useState('')
  const [ac, setAc] = useState('10')
  const [speed, setSpeed] = useState('30')
  const [description, setDescription] = useState('')
  const [background, setBackground] = useState('')
  const [notes, setNotes] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [avatarPrompt, setAvatarPrompt] = useState('')
  const [generatedAvatarPreview, setGeneratedAvatarPreview] = useState('')
  const [applyUploadAsAvatar, setApplyUploadAsAvatar] = useState(true)
  const [applyGeneratedAsAvatar, setApplyGeneratedAsAvatar] = useState(true)
  const [isAlive, setIsAlive] = useState(true)
  const [stats, setStats] = useState<StatsState>({
    str: '10', dex: '10', con: '10', int: '10', wis: '10', cha: '10',
  })
  const [statsComputed, setStatsComputed] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const [racePickerOpen, setRacePickerOpen] = useState(false)
  const [classPickerOpen, setClassPickerOpen] = useState(false)

  useEffect(() => {
    if (character && !hydrated) {
      setType(character.type)
      setName(character.name)
      setRace(character.race ?? '')
      setCharClass(character.class ?? '')
      setLevel(String(character.level))
      setHpMax(String(character.hp_max))
      setHpCurrent(String(character.hp_current))
      setAc(String(character.ac))
      setSpeed(String(character.speed))
      setDescription(character.description ?? '')
      setBackground(character.background ?? '')
      setNotes(character.notes ?? '')
      setAvatarUrl(character.image_url ?? '')
      setIsAlive(character.is_alive)
      setStats({
        str: String(character.stats.str), dex: String(character.stats.dex),
        con: String(character.stats.con), int: String(character.stats.int),
        wis: String(character.stats.wis), cha: String(character.stats.cha),
      })
      setHydrated(true)
    }
  }, [character, hydrated])

  const autoCompute = useCallback(() => {
    if (!charClass && !race) return
    const lvl = Math.max(1, parseInt(level, 10) || 1)
    const computed = computeStats(charClass || undefined, race || undefined, lvl)
    setStats({
      str: String(computed.str), dex: String(computed.dex), con: String(computed.con),
      int: String(computed.int), wis: String(computed.wis), cha: String(computed.cha),
    })
    const raceData = RACES.find((r) => r.name === race)
    if (raceData) setSpeed(String(raceData.speed))
    setStatsComputed(true)
  }, [charClass, race, level])

  function setStat(key: StatKey, value: string) {
    setStats((prev) => ({ ...prev, [key]: value }))
    setStatsComputed(false)
  }
  function parseStat(v: string) { const n = parseInt(v, 10); return isNaN(n) ? 10 : Math.max(1, Math.min(30, n)) }
  function parseLevel(v: string) { const n = parseInt(v, 10); return isNaN(n) ? 1 : Math.max(1, Math.min(20, n)) }
  function parseNum(v: string, fb: number) { const n = parseInt(v, 10); return isNaN(n) ? fb : Math.max(0, n) }

  async function handleSave() {
    if (!name.trim()) { Alert.alert('Validation', 'Character name is required.'); return }
    const parsedHpMax = parseNum(hpMax, character?.hp_max ?? 10)
    const parsedHpCurrent = parseNum(hpCurrent, character?.hp_current ?? parsedHpMax)
    try {
      await updateCharacter.mutateAsync({
        id: charId,
        input: {
          name: name.trim(),
          race: race.trim() || undefined,
          class: type === 'pc' ? charClass.trim() || undefined : undefined,
          level: type === 'pc' ? parseLevel(level) : 1,
          hp_max: parsedHpMax,
          hp_current: Math.min(parsedHpCurrent, parsedHpMax),
          ac: parseNum(ac, 10), speed: parseNum(speed, 30),
          description: description.trim() || undefined,
          background: background.trim() || undefined,
          notes: notes.trim() || undefined,
          image_url: avatarUrl.trim() || undefined,
          is_alive: isAlive,
          stats: {
            str: parseStat(stats.str), dex: parseStat(stats.dex),
            con: parseStat(stats.con), int: parseStat(stats.int),
            wis: parseStat(stats.wis), cha: parseStat(stats.cha),
          },
        },
      })
      router.back()
    } catch (err) { Alert.alert('Error', (err as Error).message) }
  }

  async function performDelete() {
    try {
      await deleteCharacter.mutateAsync({ id: charId, campaignId: character?.campaign_id })
      router.replace('/(app)/characters')
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  async function handlePickAvatar() {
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

    try {
      const asset = result.assets[0]
      const uploaded = await uploadCharacterImage.mutateAsync({
        characterId: charId,
        uri: asset.uri,
        filename: asset.fileName ?? `character-avatar-${Date.now()}.jpg`,
      })
      setGeneratedAvatarPreview(uploaded)
      if (applyUploadAsAvatar) {
        setAvatarUrl(uploaded)
        Alert.alert('Avatar updated', 'Uploaded image is now set as avatar.')
      } else {
        Alert.alert('Uploaded', 'Image uploaded. Tap "Use Preview as Avatar" if you want to apply it.')
      }
    } catch (err) {
      Alert.alert('Upload failed', (err as Error).message)
    }
  }

  function handleGenerateAvatar() {
    const prompt = avatarPrompt.trim()
    if (!prompt) {
      Alert.alert('Prompt required', 'Describe the character appearance first.')
      return
    }
    const generated = generateCharacterAvatarFromPromptUrl(prompt, `${name}-${race}-${charClass}-${level}`)
    setGeneratedAvatarPreview(generated)
    if (applyGeneratedAsAvatar) {
      setAvatarUrl(generated)
      Alert.alert('Avatar generated', 'Generated image is set as avatar.')
    } else {
      Alert.alert('Preview generated', 'Review it first, then tap "Use Preview as Avatar" if you like it.')
    }
  }

  function handleDelete() {
    const message = `Delete "${character?.name}"? This cannot be undone.`
    if (Platform.OS === 'web') {
      const browserApi = globalThis as typeof globalThis & { confirm?: (msg: string) => boolean }
      const confirmed = browserApi.confirm ? browserApi.confirm(message) : true
      if (!confirmed) return
      void performDelete()
      return
    }

    Alert.alert('Delete Character', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: () => { void performDelete() },
      },
    ])
  }

  if (isLoading || !hydrated) {
    return <View style={[styles.center, { backgroundColor: c.bg }]}><ActivityIndicator color={c.goldMid} size="large" /></View>
  }

  const inputStyle = [styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.surface }]
  const labelStyle = [styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]
  const sectionStyle = [styles.section, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]
  const displayAvatar = avatarUrl || generatedAvatarPreview || generateCharacterAvatarUrl({ name, race, class: charClass, level: parseInt(level, 10) || 1 })

  function PickerTrigger({ label, value, placeholder, onPress }: {
    label: string; value: string; placeholder: string; onPress: () => void
  }) {
    return (
      <View>
        <Text style={labelStyle}>{label}</Text>
        <TouchableOpacity
          style={[styles.pickerTrigger, { borderColor: value ? c.goldMid + '88' : c.border, borderRadius: b.md, backgroundColor: c.surface }]}
          onPress={onPress} activeOpacity={0.8}
        >
          <Text style={[styles.pickerTriggerText, { color: value ? c.text : c.textFaint }]} numberOfLines={1}>
            {value || placeholder}
          </Text>
          <Ionicons name="chevron-down" size={16} color={c.textFaint} />
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={16} color={c.goldMid} />
            <Text style={[styles.backText, { color: c.goldMid }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.screenTitle, { color: c.gem, fontFamily: theme.fonts.heading.family }]}>Edit Character</Text>
          <View style={[styles.typeBadge, {
            backgroundColor: type === 'pc' ? '#3B82F622' : '#F9731622',
            borderColor: type === 'pc' ? '#3B82F666' : '#F9731666', borderRadius: b.full,
          }]}>
            <Text style={[styles.typeBadgeText, { color: type === 'pc' ? '#3B82F6' : '#F97316' }]}>
              {type === 'pc' ? 'Player Character' : 'NPC'}
            </Text>
          </View>
        </View>

        {/* Basic Info */}
        <View style={sectionStyle}>
          <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.title.family }]}>Basic Info</Text>

          <Text style={labelStyle}>Name <Text style={{ color: c.danger }}>*</Text></Text>
          <TextInput style={inputStyle} value={name} onChangeText={setName}
            placeholder="Character name" placeholderTextColor={c.textFaint} maxLength={100} />

          <View style={styles.mt}>
            <PickerTrigger label="Race" value={race} placeholder="Select a race…" onPress={() => setRacePickerOpen(true)} />
          </View>

          {type === 'pc' && (
            <>
              <View style={styles.mt}>
                <PickerTrigger label="Class" value={charClass} placeholder="Select a class…" onPress={() => setClassPickerOpen(true)} />
              </View>
              <View style={styles.mt}>
                <Text style={labelStyle}>Level</Text>
                <TextInput style={inputStyle} value={level} onChangeText={setLevel}
                  placeholder="1" placeholderTextColor={c.textFaint} keyboardType="numeric" />
              </View>
            </>
          )}

          <View style={styles.twoRow}>
            <View style={styles.twoCol}>
              <Text style={labelStyle}>Current HP</Text>
              <TextInput style={inputStyle} value={hpCurrent} onChangeText={setHpCurrent}
                placeholder="0" placeholderTextColor={c.textFaint} keyboardType="numeric" />
            </View>
            <View style={styles.twoCol}>
              <Text style={labelStyle}>Max HP</Text>
              <TextInput style={inputStyle} value={hpMax} onChangeText={setHpMax}
                placeholder="10" placeholderTextColor={c.textFaint} keyboardType="numeric" />
            </View>
          </View>

          <View style={styles.twoRow}>
            <View style={styles.twoCol}>
              <Text style={labelStyle}>Armor Class</Text>
              <TextInput style={inputStyle} value={ac} onChangeText={setAc}
                placeholder="10" placeholderTextColor={c.textFaint} keyboardType="numeric" />
            </View>
            <View style={styles.twoCol}>
              <Text style={labelStyle}>Speed (ft)</Text>
              <TextInput style={inputStyle} value={speed} onChangeText={setSpeed}
                placeholder="30" placeholderTextColor={c.textFaint} keyboardType="numeric" />
            </View>
          </View>

          <View style={[styles.toggleRow, { borderTopColor: c.border }]}>
            <View>
              <Text style={[styles.toggleLabel, { color: c.text }]}>Is Alive</Text>
              <Text style={[styles.toggleSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                Deceased characters show a skull indicator
              </Text>
            </View>
            <Switch value={isAlive} onValueChange={setIsAlive}
              trackColor={{ false: 'rgba(239,68,68,0.3)', true: 'rgba(16,185,129,0.4)' }}
              thumbColor={isAlive ? '#10B981' : '#EF4444'} />
          </View>
        </View>

        {/* Avatar */}
        <View style={sectionStyle}>
          <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.title.family }]}>Avatar</Text>
          <View style={styles.avatarTopRow}>
            <Image source={{ uri: displayAvatar }} style={[styles.avatarPreview, { borderColor: c.primary, borderRadius: b.full }]} />
            <View style={styles.avatarActions}>
              <TouchableOpacity style={[styles.avatarActionBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={handlePickAvatar}>
                <Ionicons name="cloud-upload-outline" size={14} color={c.textMuted} />
                <Text style={[styles.avatarActionText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>
                  {uploadCharacterImage.isPending ? 'Uploading...' : 'Upload Avatar'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.avatarActionBtn, { borderColor: c.primary + '66', borderRadius: b.md }]} onPress={handleGenerateAvatar}>
                <Ionicons name="sparkles-outline" size={14} color={c.primary} />
                <Text style={[styles.avatarActionText, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>Generate from Prompt</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.avatarActionBtn, { borderColor: c.border, borderRadius: b.md }]}
                onPress={() => setAvatarUrl(generatedAvatarPreview || displayAvatar)}
                disabled={!generatedAvatarPreview}
              >
                <Ionicons name="checkmark-circle-outline" size={14} color={generatedAvatarPreview ? c.textMuted : c.textFaint} />
                <Text style={[styles.avatarActionText, { color: generatedAvatarPreview ? c.text : c.textFaint, fontFamily: theme.fonts.btn.family }]}>Use Preview as Avatar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.avatarActionBtn, { borderColor: c.danger + '66', borderRadius: b.md }]} onPress={() => setAvatarUrl('')}>
                <Ionicons name="trash-outline" size={14} color={c.danger} />
                <Text style={[styles.avatarActionText, { color: c.danger, fontFamily: theme.fonts.btn.family }]}>Remove Avatar</Text>
              </TouchableOpacity>
            </View>
          </View>
          <Text style={labelStyle}>Avatar Prompt</Text>
          <TextInput
            style={[inputStyle, styles.textarea]}
            value={avatarPrompt}
            onChangeText={setAvatarPrompt}
            placeholder="e.g. silver-haired elf wizard with violet robes, moonlit background"
            placeholderTextColor={c.textFaint}
            multiline
            textAlignVertical="top"
            maxLength={300}
          />
          <View style={styles.switchLine}>
            <Text style={[styles.toggleSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Apply uploaded image as avatar</Text>
            <Switch value={applyUploadAsAvatar} onValueChange={setApplyUploadAsAvatar} trackColor={{ false: c.border, true: c.primary + '88' }} thumbColor={applyUploadAsAvatar ? c.primary : c.textMuted} />
          </View>
          <View style={styles.switchLine}>
            <Text style={[styles.toggleSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Apply generated image as avatar</Text>
            <Switch value={applyGeneratedAsAvatar} onValueChange={setApplyGeneratedAsAvatar} trackColor={{ false: c.border, true: c.primary + '88' }} thumbColor={applyGeneratedAsAvatar ? c.primary : c.textMuted} />
          </View>
        </View>

        {/* Ability Scores */}
        <View style={sectionStyle}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.title.family }]}>Ability Scores</Text>
              {statsComputed && (charClass || race) ? (
                <Text style={[styles.computedNote, { color: c.success }]}>
                  ✦ Standard Array · {charClass || '?'}{race ? ` · ${race}` : ''}{type === 'pc' ? ` · Lv ${level}` : ''}
                </Text>
              ) : (
                <Text style={[styles.computedNote, { color: c.textFaint }]}>
                  {charClass || race ? 'Tap ↻ to recalculate from class/race/level' : 'Select race & class to auto-fill'}
                </Text>
              )}
            </View>
            {(charClass || race) && (
              <TouchableOpacity
                style={[styles.recalcBtn, { borderColor: c.goldMid + '66', borderRadius: b.full }]}
                onPress={autoCompute}
              >
                <Ionicons name="refresh" size={14} color={c.goldMid} />
                <Text style={[styles.recalcText, { color: c.goldMid, fontFamily: theme.fonts.caption.family }]}>Recalc</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.statsGrid}>
            {STAT_KEYS.map((key) => {
              const val = parseInt(stats[key], 10) || 10
              const mod = getMod(val)
              const color = ABILITY_COLORS[key]
              return (
                <View key={key} style={[styles.statCell, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]}>
                  <View style={[styles.statColorBar, { backgroundColor: color }]} />
                  <Text style={[styles.statLabelText, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                    {STAT_LABELS[key]}
                  </Text>
                  <TextInput
                    style={[styles.statInput, { color: c.text, fontFamily: theme.fonts.heading.family }]}
                    value={stats[key]} onChangeText={(v) => setStat(key, v)}
                    keyboardType="numeric" maxLength={2} textAlign="center"
                  />
                  <Text style={[styles.statMod, { color: color, fontFamily: theme.fonts.caption.family }]}>{mod}</Text>
                </View>
              )
            })}
          </View>
        </View>

        {/* Lore */}
        <View style={sectionStyle}>
          <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.title.family }]}>Lore</Text>
          <Text style={labelStyle}>Description</Text>
          <TextInput style={[inputStyle, styles.textarea]} value={description} onChangeText={setDescription}
            placeholder="Appearance, personality…" placeholderTextColor={c.textFaint}
            multiline textAlignVertical="top" maxLength={1000} />
          <Text style={[labelStyle, styles.mt]}>Background</Text>
          <TextInput style={[inputStyle, styles.textarea]} value={background} onChangeText={setBackground}
            placeholder="Character history and backstory…" placeholderTextColor={c.textFaint}
            multiline textAlignVertical="top" maxLength={2000} />
          <Text style={[labelStyle, styles.mt]}>Notes</Text>
          <TextInput style={[inputStyle, styles.textarea]} value={notes} onChangeText={setNotes}
            placeholder="Player notes, reminders…" placeholderTextColor={c.textFaint}
            multiline textAlignVertical="top" maxLength={2000} />
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: updateCharacter.isPending ? c.goldMid + '66' : c.goldMid, borderRadius: b.lg }]}
          onPress={handleSave} disabled={updateCharacter.isPending} activeOpacity={0.85}
        >
          {updateCharacter.isPending ? <ActivityIndicator color={c.bg} />
            : <Text style={[styles.saveBtnText, { color: c.bg, fontFamily: theme.fonts.btn.family }]}>Save Changes</Text>}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.deleteBtn, { borderColor: c.danger + '55', backgroundColor: c.danger + '11', borderRadius: b.lg }]}
          onPress={handleDelete} disabled={deleteCharacter.isPending} activeOpacity={0.8}
        >
          {deleteCharacter.isPending ? <ActivityIndicator color={c.danger} />
            : (
              <View style={styles.deleteBtnInner}>
                <Ionicons name="trash-outline" size={15} color={c.danger} />
                <Text style={[styles.deleteBtnText, { color: c.danger, fontFamily: theme.fonts.btn.family }]}>Delete Character</Text>
              </View>
            )}
        </TouchableOpacity>
      </ScrollView>

      <OptionPickerModal visible={racePickerOpen} title="Choose Race" options={RACE_OPTIONS}
        selected={race} onSelect={setRace} onClose={() => setRacePickerOpen(false)} />
      <OptionPickerModal visible={classPickerOpen} title="Choose Class" options={CLASS_OPTIONS}
        selected={charClass} onSelect={setCharClass} onClose={() => setClassPickerOpen(false)} />
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex:             { flex: 1 },
  center:           { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll:           { paddingBottom: SPACING.xxxl },
  header:           { paddingHorizontal: SPACING.lg, paddingTop: SPACING.xl + 24, paddingBottom: SPACING.md, gap: SPACING.sm },
  backBtn:          { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText:         { fontSize: 13 },
  screenTitle:      { fontSize: 26, fontWeight: '800', letterSpacing: 1 },
  typeBadge:        { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: 4, alignSelf: 'flex-start' },
  typeBadgeText:    { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  section:          { marginHorizontal: SPACING.lg, marginBottom: SPACING.md, padding: SPACING.lg, borderWidth: 1, gap: SPACING.xs },
  sectionTitle:     { fontSize: 15, fontWeight: '700', marginBottom: 2 },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: SPACING.sm },
  computedNote:     { fontSize: 10, letterSpacing: 0.5, marginTop: 2 },
  recalcBtn:        { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, paddingHorizontal: SPACING.sm, paddingVertical: 5 },
  recalcText:       { fontSize: 10, letterSpacing: 1 },
  label:            { fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 },
  mt:               { marginTop: SPACING.sm },
  input:            { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: 11, fontSize: 14 },
  textarea:         { minHeight: 90, paddingTop: 10 },
  pickerTrigger:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: 11 },
  pickerTriggerText:{ fontSize: 14, flex: 1 },
  twoRow:           { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  twoCol:           { flex: 1, gap: SPACING.xs },
  toggleRow:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.md, paddingTop: SPACING.md, borderTopWidth: 1 },
  toggleLabel:      { fontSize: 14, fontWeight: '600' },
  toggleSub:        { fontSize: 10, letterSpacing: 0.5, marginTop: 2 },
  statsGrid:        { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  statCell:         { width: '30%', flexGrow: 1, borderWidth: 1, overflow: 'hidden', alignItems: 'center', paddingBottom: SPACING.sm },
  statColorBar:     { width: '100%', height: 4, marginBottom: SPACING.xs },
  statLabelText:    { fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 2 },
  statInput:        { fontSize: 22, fontWeight: '700', width: '80%', textAlign: 'center', paddingVertical: 2 },
  statMod:          { fontSize: 11, fontWeight: '700' },
  avatarTopRow:     { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.sm },
  avatarPreview:    { width: 120, height: 120, borderWidth: 2 },
  avatarActions:    { flex: 1, gap: 8 },
  avatarActionBtn:  { borderWidth: 1, minHeight: 34, paddingHorizontal: SPACING.sm, flexDirection: 'row', alignItems: 'center', gap: 6 },
  avatarActionText: { fontSize: 11, fontWeight: '700' },
  switchLine:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.xs },
  saveBtn:          { marginHorizontal: SPACING.lg, paddingVertical: SPACING.md + 2, alignItems: 'center', marginBottom: SPACING.md },
  saveBtnText:      { fontSize: 15, fontWeight: '700', letterSpacing: 1 },
  deleteBtn:        { marginHorizontal: SPACING.lg, paddingVertical: SPACING.md + 2, alignItems: 'center', borderWidth: 1 },
  deleteBtnInner:   { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  deleteBtnText:    { fontSize: 15, fontWeight: '600', letterSpacing: 0.5 },
})
