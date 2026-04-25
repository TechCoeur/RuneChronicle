import { useState, useEffect, useCallback } from 'react'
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
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useCreateCharacter, useAddCharacterItem, useAddCharacterSpell } from '@runechronicle/api'
import { useUserRole } from '@/hooks/useUserRole'
import type { CharacterType, CreateCharacterInput } from '@runechronicle/types'
import {
  RACES, computeStats,
  getClassSaveProficiencies, getInitialSkillProficiencies,
  getDefaultSpellSlots, getDefaultStarterSpells, getSuggestedMaxHp,
  getRaceSkillProficiencies, getStartingItemsForClassAndRace,
  type StartingItem,
} from '@/constants/dnd5e'
import { generateCharacterAvatarUrl } from '@/utils/avatar'

const TYPE_TABS: { key: CharacterType; label: string }[] = [
  { key: 'pc', label: 'Player Character' },
  { key: 'npc', label: 'NPC' },
]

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

export default function NewCharacterScreen() {
  const params = useLocalSearchParams<{ id: string | string[]; type?: CharacterType | CharacterType[] }>()
  const campaignId = (Array.isArray(params.id) ? params.id[0] : params.id) ?? ''
  const requestedType = Array.isArray(params.type) ? params.type[0] : params.type
  const createCharacter = useCreateCharacter()
  const addItem = useAddCharacterItem()
  const addSpell = useAddCharacterSpell()
  const { isDM } = useUserRole(campaignId)

  // Players can only create PCs — if somehow navigated with type=npc, default to pc
  const [type, setType] = useState<CharacterType>(
    requestedType === 'npc' && isDM ? 'npc' : 'pc'
  )
  const [creationMode, setCreationMode] = useState<'standard' | 'customized'>('standard')
  const [name, setName] = useState('')
  const [race, setRace] = useState('')
  const [charClass, setCharClass] = useState('')
  const [level, setLevel] = useState('1')
  const [hpMax, setHpMax] = useState('')
  const [hpManuallyEdited, setHpManuallyEdited] = useState(false)
  const [ac, setAc] = useState('10')
  const [speed, setSpeed] = useState('30')
  const [description, setDescription] = useState('')
  const [stats, setStats] = useState<StatsState>({
    str: '10',
    dex: '10',
    con: '10',
    int: '10',
    wis: '10',
    cha: '10',
  })
  const [saveProficiencies, setSaveProficiencies] = useState<StatKey[]>([])
  const [skillProficiencies, setSkillProficiencies] = useState<string[]>([])
  const [npcDefaultsApplied, setNpcDefaultsApplied] = useState(false)

  const autoCompute = useCallback(() => {
    if (!charClass && !race) return
    const lvl = Math.max(1, parseInt(level, 10) || 1)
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
    if (raceData) setSpeed(String(raceData.speed))
  }, [charClass, race, level])

  useEffect(() => {
    if (creationMode === 'standard' && (charClass || race)) autoCompute()
  }, [charClass, race, level, creationMode])

  useEffect(() => {
    if (type !== 'npc' || npcDefaultsApplied || charClass || race) return
    const lvl = parseLevel(level)
    const baselineHp = Math.max(6, 6 + lvl * 2)
    setStats({ str: '12', dex: '12', con: '12', int: '10', wis: '10', cha: '10' })
    if (!hpManuallyEdited && !hpMax) setHpMax(String(baselineHp))
    if (!ac || ac === '10') setAc('12')
    if (!speed) setSpeed('30')
    setNpcDefaultsApplied(true)
  }, [type, npcDefaultsApplied, charClass, race, level, hpManuallyEdited, hpMax, ac, speed])

  useEffect(() => {
    if (type !== 'pc') {
      setSaveProficiencies([])
      setSkillProficiencies([])
      return
    }
    setSaveProficiencies(getClassSaveProficiencies(charClass))
    setSkillProficiencies([
      ...new Set([
        ...getInitialSkillProficiencies(charClass),
        ...getRaceSkillProficiencies(race),
      ]),
    ])
  }, [type, charClass, race])

  useEffect(() => {
    if (type !== 'pc') return
    if (hpManuallyEdited && hpMax !== '') return
    const suggested = getSuggestedMaxHp(charClass || undefined, parseLevel(level), parseStat(stats.con))
    if (suggested !== null) setHpMax(String(suggested))
  }, [type, hpManuallyEdited, hpMax, charClass, level, stats.con])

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

  async function handleSubmit() {
    if (!campaignId) {
      Alert.alert('Error', 'Missing campaign context. Please reopen this page from the campaign.')
      return
    }
    if (!name.trim()) {
      Alert.alert('Validation', 'Character name is required.')
      return
    }

    try {
      const characterInput: CreateCharacterInput = {
        campaign_id: campaignId,
        name: name.trim(),
        type,
        race: race.trim() || undefined,
        class: charClass.trim() || undefined,
        level: parseLevel(level),
        image_url: generateCharacterAvatarUrl({
          name: name.trim(),
          race: race.trim() || undefined,
          class: charClass.trim() || undefined,
          level: parseLevel(level),
        }),
        hp_max: parseNumeric(hpMax, 10),
        hp_current: parseNumeric(hpMax, 10),
        ac: parseNumeric(ac, 10),
        speed: parseNumeric(speed, 30),
        description: description.trim() || undefined,
        stats: {
          str: parseStat(stats.str),
          dex: parseStat(stats.dex),
          con: parseStat(stats.con),
          int: parseStat(stats.int),
          wis: parseStat(stats.wis),
          cha: parseStat(stats.cha),
        },
        is_alive: true,
      }

      // Keep NPC saves compatible even if optional SRD columns are not present.
      if (type === 'pc') {
        characterInput.save_proficiencies = saveProficiencies
        characterInput.skill_proficiencies = skillProficiencies
        characterInput.spell_slots = getDefaultSpellSlots(charClass || undefined, parseLevel(level))
      }

      const character = await createCharacter.mutateAsync(characterInput)

      if (charClass) {
        const startingItems = getStartingItemsForClassAndRace(charClass || undefined, race || undefined)
        const starterSpells = getDefaultStarterSpells(charClass || undefined, parseLevel(level))
        const seedResults = await Promise.allSettled([
          ...startingItems.map((item: StartingItem) =>
            addItem.mutateAsync({
              character_id: character.id,
              name: item.name,
              quantity: item.quantity,
              description: item.description,
            })
          ),
          ...starterSpells.map((spell) =>
            addSpell.mutateAsync({
              character_id: character.id,
              name: spell.name,
              level: spell.level,
              school: spell.school,
              description: spell.description,
              is_prepared: spell.is_prepared ?? spell.level === 0,
              is_known: spell.is_known ?? true,
            })
          ),
        ])
        const seedFailures = seedResults.filter((result) => result.status === 'rejected')
        if (seedFailures.length > 0) {
          Alert.alert(
            'Character Created',
            'Character was created, but some default equipment/spells could not be added. You can edit them from the character sheet.'
          )
        }
      }
      router.back()
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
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
          <Text className="text-parchment text-2xl font-bold">New Character</Text>
        </View>

        {/* Type toggle — NPCs only for DMs */}
        {isDM && (
          <View className="flex-row mx-5 mb-6 bg-white/5 rounded-xl p-1 border border-parchment/10">
            {TYPE_TABS.map((tab) => (
              <TouchableOpacity
                key={tab.key}
                className={`flex-1 py-2.5 rounded-lg items-center ${
                  type === tab.key ? 'bg-gold/20' : ''
                }`}
                onPress={() => setType(tab.key)}
              >
                <Text
                  className={`text-sm font-semibold ${
                    type === tab.key ? 'text-gold' : 'text-parchment/50'
                  }`}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Basic Info */}
        <View className="mx-5 bg-white/5 rounded-xl p-4 border border-parchment/10 mb-4">
          <Text className="text-parchment text-base font-bold mb-4">Basic Info</Text>

          <View className="mb-4">
            <FieldLabel label="Name" required />
            <StyledInput
              value={name}
              onChangeText={setName}
              placeholder="Character name"
              maxLength={100}
            />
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
            <StyledInput
              value={charClass}
              onChangeText={setCharClass}
              placeholder={type === 'pc' ? 'e.g. Fighter, Wizard' : 'e.g. Guard, Priest, Assassin'}
              maxLength={60}
            />
          </View>

          <View className="mb-4">
            <FieldLabel label="Level" />
            <StyledInput
              value={level}
              onChangeText={setLevel}
              placeholder="1"
              numeric
            />
          </View>

          {/* HP / AC / Speed row */}
          <View className="flex-row gap-3 mb-4">
            <View className="flex-1">
              <FieldLabel label="HP Max" />
              <StyledInput
                value={hpMax}
                onChangeText={(v) => { setHpMax(v); setHpManuallyEdited(true) }}
                placeholder="e.g. 28"
                numeric
              />
            </View>
            <View className="flex-1">
              <FieldLabel label="AC" />
              <StyledInput
                value={ac}
                onChangeText={setAc}
                placeholder="10"
                numeric
              />
            </View>
            <View className="flex-1">
              <FieldLabel label="Speed (ft)" />
              <StyledInput
                value={speed}
                onChangeText={setSpeed}
                placeholder="30"
                numeric
              />
            </View>
          </View>

          <View>
            <FieldLabel label="Description" />
            <StyledInput
              value={description}
              onChangeText={setDescription}
              placeholder="Appearance, personality, backstory..."
              multiline
              maxLength={1000}
            />
          </View>
        </View>

        {/* Ability Scores */}
        <View className="mx-5 bg-white/5 rounded-xl p-4 border border-parchment/10 mb-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-parchment text-base font-bold">Ability Scores</Text>
            <View className="flex-row bg-white/5 rounded-lg p-0.5 border border-parchment/10">
              <TouchableOpacity
                className={`px-3 py-1.5 rounded-md ${creationMode === 'standard' ? 'bg-gold/20' : ''}`}
                onPress={() => setCreationMode('standard')}
              >
                <Text className={`text-xs font-semibold ${creationMode === 'standard' ? 'text-gold' : 'text-parchment/50'}`}>Standard</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={`px-3 py-1.5 rounded-md ${creationMode === 'customized' ? 'bg-gold/20' : ''}`}
                onPress={() => setCreationMode('customized')}
              >
                <Text className={`text-xs font-semibold ${creationMode === 'customized' ? 'text-gold' : 'text-parchment/50'}`}>Customized</Text>
              </TouchableOpacity>
            </View>
          </View>
          {creationMode === 'standard' ? (
            <Text className="text-parchment/40 text-xs mb-3">
              Stats are auto-calculated from your class & race. Switch to Customized to override.
            </Text>
          ) : (
            <Text className="text-parchment/40 text-xs mb-3">
              Defaults are pre-filled from your class & race — edit freely.
            </Text>
          )}
          <View className="flex-row flex-wrap gap-3">
            {STAT_KEYS.map((key) => (
              <View
                key={key}
                className="flex-1 items-center"
                style={{ minWidth: '28%' }}
              >
                <Text className="text-parchment/60 text-xs font-semibold uppercase tracking-wider mb-1.5">
                  {STAT_LABELS[key]}
                </Text>
                <TextInput
                  className={`rounded-lg text-center text-base font-bold border w-full py-2 ${
                    creationMode === 'standard'
                      ? 'bg-white/5 text-parchment/50 border-parchment/10'
                      : 'bg-white/10 text-parchment border-parchment/20'
                  }`}
                  value={stats[key]}
                  onChangeText={(v) => creationMode === 'customized' && setStat(key, v)}
                  keyboardType="numeric"
                  maxLength={2}
                  editable={creationMode === 'customized'}
                />
              </View>
            ))}
          </View>
        </View>

        {/* Submit */}
        <View className="mx-5">
          <TouchableOpacity
            className={`rounded-lg py-4 items-center ${
              (createCharacter.isPending || addItem.isPending || addSpell.isPending) ? 'bg-gold/40' : 'bg-gold'
            }`}
            onPress={handleSubmit}
            disabled={createCharacter.isPending || addItem.isPending || addSpell.isPending}
          >
            {(createCharacter.isPending || addItem.isPending || addSpell.isPending) ? (
              <ActivityIndicator color="#0f0520" />
            ) : (
              <Text className="text-ink font-bold text-base">Create Character</Text>
            )}
          </TouchableOpacity>
          {type === 'npc' ? (
            <Text className="text-parchment/45 text-xs mt-3 text-center">
              NPC defaults are auto-filled. Add race/class for better stat and equipment suggestions.
            </Text>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
