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
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useCharacter, useUpdateCharacter, useDeleteCharacter } from '@runechronicle/api'
import type { CharacterType } from '@runechronicle/types'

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
  const { id, charId } = useLocalSearchParams<{ id: string; charId: string }>()
  const { data: character, isLoading } = useCharacter(charId)
  const updateCharacter = useUpdateCharacter()
  const deleteCharacter = useDeleteCharacter()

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
          class: type === 'pc' ? charClass.trim() || undefined : undefined,
          level: type === 'pc' ? parseLevel(level) : 1,
          hp_max: parsedHpMax,
          hp_current: Math.min(parsedHpCurrent, parsedHpMax),
          ac: parseNumeric(ac, 10),
          speed: parseNumeric(speed, 30),
          description: description.trim() || undefined,
          background: background.trim() || undefined,
          notes: notes.trim() || undefined,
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

  function handleDelete() {
    const message = `Are you sure you want to delete "${character?.name}"? This cannot be undone.`
    const runDelete = async () => {
      try {
        await deleteCharacter.mutateAsync({ id: charId, campaignId: id })
        router.replace(`/(app)/campaigns/${id}/characters`)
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

          {type === 'pc' && (
            <>
              <View className="mb-4">
                <FieldLabel label="Class" />
                <StyledInput value={charClass} onChangeText={setCharClass} placeholder="e.g. Fighter" maxLength={60} />
              </View>

              <View className="mb-4">
                <FieldLabel label="Level" />
                <StyledInput value={level} onChangeText={setLevel} placeholder="1" numeric />
              </View>
            </>
          )}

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

        {/* Ability Scores */}
        <View className="mx-5 bg-white/5 rounded-xl p-4 border border-parchment/10 mb-4">
          <Text className="text-parchment text-base font-bold mb-4">Ability Scores</Text>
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
