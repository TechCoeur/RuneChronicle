import { useState, useEffect } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Switch,
  Image,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { Ionicons } from '@expo/vector-icons'
import { useCharacter, useUpdateCharacter, useDeleteCharacter, useUploadCharacterImage } from '@runechronicle/api'
import type { CharacterType } from '@runechronicle/types'
import { RACES, computeStats } from '@/constants/dnd5e'
import { generateCharacterAvatarFromPromptUrl, generateCharacterAvatarUrl } from '@/utils/avatar'

const STAT_KEYS = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const
const STAT_LABELS: Record<typeof STAT_KEYS[number], string> = {
  str: 'STR',
  dex: 'DEX',
  con: 'CON',
  int: 'INT',
  wis: 'WIS',
  cha: 'CHA',
}

type StatKey = typeof STAT_KEYS[number]
type StatsState = Record<StatKey, string>

function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <Text className="text-parchment/70 text-sm mb-2 font-medium">
      {label}
      {required && <Text className="text-gold"> *</Text>}
    </Text>
  )
}

function StyledInput({
  value,
  onChangeText,
  placeholder,
  numeric,
  multiline,
  maxLength,
}: {
  value: string
  onChangeText: (v: string) => void
  placeholder?: string
  numeric?: boolean
  multiline?: boolean
  maxLength?: number
}) {
  return (
    <TextInput
      className={`bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20 ${
        multiline ? 'min-h-[100]' : ''
      }`}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="rgba(245,230,200,0.3)"
      keyboardType={numeric ? 'numeric' : 'default'}
      multiline={multiline}
      textAlignVertical={multiline ? 'top' : 'center'}
      maxLength={maxLength}
    />
  )
}

export default function EditCharacterScreen() {
  const params = useLocalSearchParams<{ id: string | string[]; charId: string | string[] }>()
  const campaignId = (Array.isArray(params.id) ? params.id[0] : params.id) ?? ''
  const charId = (Array.isArray(params.charId) ? params.charId[0] : params.charId) ?? ''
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
    str: '10',
    dex: '10',
    con: '10',
    int: '10',
    wis: '10',
    cha: '10',
  })
  const [hydrated, setHydrated] = useState(false)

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
        str: String(character.stats.str),
        dex: String(character.stats.dex),
        con: String(character.stats.con),
        int: String(character.stats.int),
        wis: String(character.stats.wis),
        cha: String(character.stats.cha),
      })
      setHydrated(true)
    }
  }, [character, hydrated])

  function setStat(key: StatKey, value: string) {
    setStats((prev) => ({ ...prev, [key]: value }))
  }

  function parseStat(value: string): number {
    const n = parseInt(value, 10)
    return isNaN(n) ? 10 : Math.max(1, Math.min(30, n))
  }

  function parseLevel(value: string): number {
    const n = parseInt(value, 10)
    return isNaN(n) ? 1 : Math.max(1, Math.min(20, n))
  }

  function parseNumeric(value: string, fallback: number): number {
    const n = parseInt(value, 10)
    return isNaN(n) ? fallback : Math.max(0, n)
  }

  function applySuggestedStats() {
    const lvl = parseLevel(level)
    const computed = computeStats(charClass || undefined, race || undefined, lvl)
    setStats({
      str: String(computed.str),
      dex: String(computed.dex),
      con: String(computed.con),
      int: String(computed.int),
      wis: String(computed.wis),
      cha: String(computed.cha),
    })
    const raceData = RACES.find((r) => r.name.toLowerCase() === race.trim().toLowerCase())
    if (raceData && (!speed || speed === '30')) {
      setSpeed(String(raceData.speed))
    }
  }

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert('Validation', 'Character name is required.')
      return
    }

    const parsedHpMax = parseNumeric(hpMax, character?.hp_max ?? 10)
    const parsedHpCurrent = parseNumeric(hpCurrent, character?.hp_current ?? parsedHpMax)

    try {
      await updateCharacter.mutateAsync({
        id: charId,
        input: {
          name: name.trim(),
          race: race.trim() || undefined,
          class: charClass.trim() || undefined,
          level: parseLevel(level),
          hp_max: parsedHpMax,
          hp_current: Math.min(parsedHpCurrent, parsedHpMax),
          ac: parseNumeric(ac, 10),
          speed: parseNumeric(speed, 30),
          description: description.trim() || undefined,
          background: background.trim() || undefined,
          notes: notes.trim() || undefined,
          image_url: avatarUrl.trim() || undefined,
          is_alive: isAlive,
          stats: {
            str: parseStat(stats.str),
            dex: parseStat(stats.dex),
            con: parseStat(stats.con),
            int: parseStat(stats.int),
            wis: parseStat(stats.wis),
            cha: parseStat(stats.cha),
          },
        },
      })
      router.back()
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
        Alert.alert('Uploaded', 'Image uploaded. Enable apply or tap "Use Preview as Avatar".')
      }
    } catch (err) {
      Alert.alert('Upload failed', (err as Error).message)
    }
  }

  function handleGenerateAvatar() {
    const prompt = avatarPrompt.trim()
    if (!prompt) {
      Alert.alert('Prompt required', 'Describe the avatar first.')
      return
    }
    const generated = generateCharacterAvatarFromPromptUrl(prompt, `${name}-${race}-${charClass}-${level}`)
    setGeneratedAvatarPreview(generated)
    if (applyGeneratedAsAvatar) {
      setAvatarUrl(generated)
      Alert.alert('Avatar generated', 'Generated image is now set as avatar.')
    } else {
      Alert.alert('Preview generated', 'Tap "Use Preview as Avatar" if you want to apply it.')
    }
  }

  function handleDelete() {
    const message = `Are you sure you want to delete "${character?.name}"? This cannot be undone.`
    const runDelete = async () => {
      try {
        await deleteCharacter.mutateAsync({ id: charId, campaignId })
        router.replace(`/(app)/campaigns/${campaignId}/characters`)
      } catch (err) {
        Alert.alert('Error', (err as Error).message)
      }
    }

    if (Platform.OS === 'web') {
      const browserApi = globalThis as typeof globalThis & { confirm?: (msg: string) => boolean }
      const confirmed = browserApi.confirm ? browserApi.confirm(message) : true
      if (!confirmed) return
      void runDelete()
      return
    }

    Alert.alert(
      'Delete Character',
      message,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => { void runDelete() },
        },
      ]
    )
  }

  if (isLoading || !hydrated) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color="#c9a84c" />
      </View>
    )
  }

  const displayAvatar = avatarUrl || generatedAvatarPreview || generateCharacterAvatarUrl({
    name,
    race,
    class: charClass,
    level: parseInt(level, 10) || 1,
  })

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View className="px-5 pt-5 pb-4">
          <TouchableOpacity onPress={() => router.back()} className="mb-4">
            <Text className="text-gold text-sm">← Cancel</Text>
          </TouchableOpacity>
          <Text className="text-parchment text-2xl font-bold">Edit Character</Text>
        </View>

        {/* Type display (read-only after creation) */}
        <View className="mx-5 mb-4 flex-row items-center gap-2">
          <View
            className="rounded-full px-3 py-1"
            style={{
              backgroundColor: type === 'pc' ? 'rgba(59,130,246,0.15)' : 'rgba(249,115,22,0.15)',
              borderWidth: 1,
              borderColor: type === 'pc' ? 'rgba(59,130,246,0.4)' : 'rgba(249,115,22,0.4)',
            }}
          >
            <Text
              className="text-xs font-semibold"
              style={{ color: type === 'pc' ? '#3B82F6' : '#F97316' }}
            >
              {type === 'pc' ? 'Player Character' : 'NPC'}
            </Text>
          </View>
          <Text className="text-parchment/40 text-xs">(type cannot be changed)</Text>
        </View>

        {/* Basic Info */}
        <View className="mx-5 bg-white/5 rounded-xl p-4 border border-parchment/10 mb-4">
          <Text className="text-parchment text-base font-bold mb-4">Basic Info</Text>

          <View className="mb-4">
            <FieldLabel label="Name" required />
            <StyledInput value={name} onChangeText={setName} placeholder="Character name" maxLength={100} />
          </View>

          <View className="mb-4">
            <FieldLabel label="Race" />
            <StyledInput
              value={race}
              onChangeText={setRace}
              placeholder={type === 'pc' ? 'e.g. Half-Elf' : 'e.g. Goblin'}
              maxLength={60}
            />
          </View>

          <View className="mb-4">
            <FieldLabel label={type === 'pc' ? 'Class' : 'Role / Class'} />
            <StyledInput value={charClass} onChangeText={setCharClass} placeholder={type === 'pc' ? 'e.g. Fighter' : 'e.g. Guard, Merchant'} maxLength={60} />
          </View>

          <View className="mb-4">
            <FieldLabel label="Level" />
            <StyledInput value={level} onChangeText={setLevel} placeholder="1" numeric />
          </View>

          {/* HP fields */}
          <View className="flex-row gap-3 mb-4">
            <View className="flex-1">
              <FieldLabel label="Current HP" />
              <StyledInput value={hpCurrent} onChangeText={setHpCurrent} placeholder="0" numeric />
            </View>
            <View className="flex-1">
              <FieldLabel label="Max HP" />
              <StyledInput value={hpMax} onChangeText={setHpMax} placeholder="10" numeric />
            </View>
          </View>

          {/* AC & Speed */}
          <View className="flex-row gap-3 mb-4">
            <View className="flex-1">
              <FieldLabel label="AC" />
              <StyledInput value={ac} onChangeText={setAc} placeholder="10" numeric />
            </View>
            <View className="flex-1">
              <FieldLabel label="Speed (ft)" />
              <StyledInput value={speed} onChangeText={setSpeed} placeholder="30" numeric />
            </View>
          </View>

          {/* Is Alive toggle */}
          <View className="flex-row items-center justify-between py-2">
            <Text className="text-parchment/70 text-sm font-medium">Is Alive</Text>
            <Switch
              value={isAlive}
              onValueChange={setIsAlive}
              trackColor={{ false: 'rgba(239,68,68,0.3)', true: 'rgba(16,185,129,0.4)' }}
              thumbColor={isAlive ? '#10B981' : '#EF4444'}
            />
          </View>
        </View>

        {/* Avatar */}
        <View className="mx-5 bg-white/5 rounded-xl p-4 border border-parchment/10 mb-4">
          <Text className="text-parchment text-base font-bold mb-4">Avatar</Text>
          <View className="flex-row gap-3 mb-3">
            <Image
              source={{ uri: displayAvatar }}
              style={{ width: 110, height: 110, borderRadius: 55, borderWidth: 2, borderColor: 'rgba(201,168,76,0.8)' }}
            />
            <View className="flex-1 gap-2">
              <TouchableOpacity className="border border-parchment/20 rounded-lg h-9 px-3 flex-row items-center gap-2" onPress={handlePickAvatar}>
                <Ionicons name="cloud-upload-outline" size={14} color="#e7dac0" />
                <Text className="text-parchment text-xs font-bold">
                  {uploadCharacterImage.isPending ? 'Uploading...' : 'Upload Avatar'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity className="border border-violet-400/40 rounded-lg h-9 px-3 flex-row items-center gap-2" onPress={handleGenerateAvatar}>
                <Ionicons name="sparkles-outline" size={14} color="#a78bfa" />
                <Text className="text-violet-300 text-xs font-bold">Generate from Prompt</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="border border-parchment/20 rounded-lg h-9 px-3 flex-row items-center gap-2"
                onPress={() => setAvatarUrl(generatedAvatarPreview || displayAvatar)}
                disabled={!generatedAvatarPreview}
              >
                <Ionicons name="checkmark-circle-outline" size={14} color={generatedAvatarPreview ? '#e7dac0' : 'rgba(245,230,200,0.4)'} />
                <Text className={`text-xs font-bold ${generatedAvatarPreview ? 'text-parchment' : 'text-parchment/40'}`}>
                  Use Preview as Avatar
                </Text>
              </TouchableOpacity>
              <TouchableOpacity className="border border-red-500/40 rounded-lg h-9 px-3 flex-row items-center gap-2" onPress={() => setAvatarUrl('')}>
                <Ionicons name="trash-outline" size={14} color="#ef4444" />
                <Text className="text-red-400 text-xs font-bold">Remove Avatar</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View className="mb-3">
            <FieldLabel label="Avatar Prompt" />
            <StyledInput
              value={avatarPrompt}
              onChangeText={setAvatarPrompt}
              placeholder="e.g. scarred half-orc barbarian, volcanic backdrop, dramatic lighting"
              multiline
              maxLength={300}
            />
          </View>
          <View className="flex-row items-center justify-between py-1">
            <Text className="text-parchment/60 text-xs font-medium">Apply uploaded image as avatar</Text>
            <Switch
              value={applyUploadAsAvatar}
              onValueChange={setApplyUploadAsAvatar}
              trackColor={{ false: 'rgba(255,255,255,0.1)', true: 'rgba(201,168,76,0.7)' }}
              thumbColor={applyUploadAsAvatar ? '#f5e6c8' : '#ddd'}
            />
          </View>
          <View className="flex-row items-center justify-between py-1">
            <Text className="text-parchment/60 text-xs font-medium">Apply generated image as avatar</Text>
            <Switch
              value={applyGeneratedAsAvatar}
              onValueChange={setApplyGeneratedAsAvatar}
              trackColor={{ false: 'rgba(255,255,255,0.1)', true: 'rgba(167,139,250,0.7)' }}
              thumbColor={applyGeneratedAsAvatar ? '#c4b5fd' : '#ddd'}
            />
          </View>
        </View>

        {/* Ability Scores */}
        <View className="mx-5 bg-white/5 rounded-xl p-4 border border-parchment/10 mb-4">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-parchment text-base font-bold">Ability Scores</Text>
            <TouchableOpacity className="border border-parchment/20 rounded-md px-3 py-1.5" onPress={applySuggestedStats}>
              <Text className="text-parchment text-xs font-semibold">Auto-fill</Text>
            </TouchableOpacity>
          </View>
          <View className="flex-row flex-wrap gap-3">
            {STAT_KEYS.map((key) => (
              <View key={key} className="flex-1 items-center" style={{ minWidth: '28%' }}>
                <Text className="text-parchment/60 text-xs font-semibold uppercase tracking-wider mb-1.5">
                  {STAT_LABELS[key]}
                </Text>
                <TextInput
                  className="bg-white/10 text-parchment rounded-lg text-center text-base font-bold border border-parchment/20 w-full py-2"
                  value={stats[key]}
                  onChangeText={(v) => setStat(key, v)}
                  keyboardType="numeric"
                  maxLength={2}
                />
              </View>
            ))}
          </View>
        </View>

        {/* Description & Background */}
        <View className="mx-5 bg-white/5 rounded-xl p-4 border border-parchment/10 mb-4">
          <Text className="text-parchment text-base font-bold mb-4">Lore</Text>

          <View className="mb-4">
            <FieldLabel label="Description" />
            <StyledInput
              value={description}
              onChangeText={setDescription}
              placeholder="Appearance, personality..."
              multiline
              maxLength={1000}
            />
          </View>

          <View className="mb-4">
            <FieldLabel label="Background" />
            <StyledInput
              value={background}
              onChangeText={setBackground}
              placeholder="Character history and backstory..."
              multiline
              maxLength={2000}
            />
          </View>

          <View>
            <FieldLabel label="Notes" />
            <StyledInput
              value={notes}
              onChangeText={setNotes}
              placeholder="DM or player notes..."
              multiline
              maxLength={2000}
            />
          </View>
        </View>

        {/* Save */}
        <View className="mx-5 mb-4">
          <TouchableOpacity
            className={`rounded-lg py-4 items-center ${
              updateCharacter.isPending ? 'bg-gold/40' : 'bg-gold'
            }`}
            onPress={handleSave}
            disabled={updateCharacter.isPending}
          >
            {updateCharacter.isPending ? (
              <ActivityIndicator color="#0f0520" />
            ) : (
              <Text className="text-ink font-bold text-base">Save Changes</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Delete */}
        <View className="mx-5">
          <TouchableOpacity
            className="rounded-lg py-4 items-center border border-red-500/40"
            style={{ backgroundColor: 'rgba(239,68,68,0.08)' }}
            onPress={handleDelete}
            disabled={deleteCharacter.isPending}
          >
            {deleteCharacter.isPending ? (
              <ActivityIndicator color="#EF4444" />
            ) : (
              <Text className="font-bold text-base" style={{ color: '#EF4444' }}>
                Delete Character
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
