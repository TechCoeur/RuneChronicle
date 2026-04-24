import { useState, useEffect } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import {
  useEncounter,
  useCombatants,
  useUpdateEncounter,
  useNextRound,
  useUpdateHP,
  useToggleCondition,
  useAddCombatant,
  useRemoveCombatant,
  useReorderCombatants,
  useCharacters,
} from '@runechronicle/api'
import type { Combatant, EncounterStatus, Character } from '@runechronicle/types'
import { DND_CONDITIONS } from '@runechronicle/types'
import { ConditionBadge } from '@/components/ConditionBadge'
import { HPTracker } from '@/components/HPTracker'

// ─── Status helpers ────────────────────────────────────────────────────────────

const ENCOUNTER_STATUS_COLORS: Record<EncounterStatus, string> = {
  planned: '#F59E0B',
  active: '#10B981',
  completed: '#6B7280',
}

const ENCOUNTER_STATUS_LABELS: Record<EncounterStatus, string> = {
  planned: 'Planned',
  active: 'Active',
  completed: 'Completed',
}

function EncounterBadge({ status }: { status: EncounterStatus }) {
  const color = ENCOUNTER_STATUS_COLORS[status]
  return (
    <View
      className="flex-row items-center gap-1 rounded-full px-2 py-0.5 self-start"
      style={{ backgroundColor: `${color}22`, borderWidth: 1, borderColor: `${color}66` }}
    >
      <View className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
      <Text className="text-xs font-medium" style={{ color }}>
        {ENCOUNTER_STATUS_LABELS[status]}
      </Text>
    </View>
  )
}

// ─── Condition picker modal ────────────────────────────────────────────────────

interface ConditionPickerProps {
  visible: boolean
  existing: string[]
  onSelect: (condition: string) => void
  onClose: () => void
}

function ConditionPickerModal({ visible, existing, onSelect, onClose }: ConditionPickerProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          className="w-72 rounded-2xl p-5"
          style={{ backgroundColor: '#1a0a2e', borderWidth: 1, borderColor: 'rgba(201,168,76,0.3)' }}
        >
          <Text className="text-parchment font-bold text-base mb-4">Add Condition</Text>
          <View className="flex-row flex-wrap gap-2">
            {DND_CONDITIONS.map((condition) => {
              const active = existing.includes(condition)
              return (
                <TouchableOpacity
                  key={condition}
                  onPress={() => {
                    onSelect(condition)
                    onClose()
                  }}
                  className="rounded-full px-3 py-1"
                  style={{
                    backgroundColor: active ? 'rgba(139,0,0,0.35)' : 'rgba(245,230,200,0.08)',
                    borderWidth: 1,
                    borderColor: active ? 'rgba(239,68,68,0.5)' : 'rgba(245,230,200,0.2)',
                  }}
                >
                  <Text
                    className="text-xs font-medium"
                    style={{ color: active ? '#f87171' : 'rgba(245,230,200,0.7)' }}
                  >
                    {condition}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
          <TouchableOpacity
            className="mt-4 items-center py-2"
            onPress={onClose}
          >
            <Text className="text-parchment/50 text-sm">Cancel</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  )
}

// ─── Add combatant modal ───────────────────────────────────────────────────────

interface AddCombatantModalProps {
  visible: boolean
  encounterId: string
  campaignCharacters: Character[]
  existingCharacterIds: Set<string>
  onClose: () => void
  onAdd: (input: {
    name: string
    initiative: number
    hp_max: number
    ac: number
    is_player: boolean
    character_id?: string
  }) => Promise<void>
}

function rollD20(): number {
  return Math.floor(Math.random() * 20) + 1
}

function AddCombatantModal({
  visible,
  campaignCharacters,
  existingCharacterIds,
  onClose,
  onAdd,
}: AddCombatantModalProps) {
  const [tab, setTab] = useState<'campaign' | 'custom'>('campaign')

  const [customName, setCustomName] = useState('')
  const [customInitiative, setCustomInitiative] = useState('')
  const [customHpMax, setCustomHpMax] = useState('')
  const [customAc, setCustomAc] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  const availableChars = campaignCharacters.filter(
    (c) => !existingCharacterIds.has(c.id)
  )

  async function handleAddCustom() {
    if (!customName.trim()) {
      Alert.alert('Name required')
      return
    }
    const initiative = parseInt(customInitiative, 10)
    if (isNaN(initiative)) {
      Alert.alert('Initiative required', 'Enter a valid initiative number.')
      return
    }
    setIsAdding(true)
    try {
      await onAdd({
        name: customName.trim(),
        initiative,
        hp_max: parseInt(customHpMax, 10) || 0,
        ac: parseInt(customAc, 10) || 10,
        is_player: false,
      })
      setCustomName('')
      setCustomInitiative('')
      setCustomHpMax('')
      setCustomAc('')
      onClose()
    } finally {
      setIsAdding(false)
    }
  }

  async function handleAddCharacter(character: Character) {
    setIsAdding(true)
    try {
      await onAdd({
        name: character.name,
        initiative: rollD20(),
        hp_max: character.hp_max,
        ac: character.ac,
        is_player: character.type === 'pc',
        character_id: character.id,
      })
      onClose()
    } finally {
      setIsAdding(false)
    }
  }

  function handleRollInitiative() {
    setCustomInitiative(String(rollD20()))
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        className="flex-1 justify-end"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity
          className="flex-1"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onPress={onClose}
        />
        <View
          className="rounded-t-3xl p-5"
          style={{
            backgroundColor: '#1a0a2e',
            borderTopWidth: 1,
            borderColor: 'rgba(201,168,76,0.3)',
            maxHeight: '80%',
          }}
        >
          <View className="w-10 h-1 rounded-full self-center mb-4" style={{ backgroundColor: 'rgba(245,230,200,0.2)' }} />

          <Text className="text-parchment font-bold text-lg mb-4">Add Combatant</Text>

          <View
            className="flex-row rounded-lg mb-4 p-0.5"
            style={{ backgroundColor: 'rgba(245,230,200,0.08)' }}
          >
            {(['campaign', 'custom'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                className="flex-1 py-2 rounded-md items-center"
                style={tab === t ? { backgroundColor: 'rgba(201,168,76,0.2)' } : undefined}
                onPress={() => setTab(t)}
              >
                <Text
                  className="text-sm font-medium"
                  style={{ color: tab === t ? '#c9a84c' : 'rgba(245,230,200,0.5)' }}
                >
                  {t === 'campaign' ? 'From Campaign' : 'Custom'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {tab === 'campaign' ? (
            <ScrollView style={{ maxHeight: 300 }} keyboardShouldPersistTaps="handled">
              {availableChars.length === 0 ? (
                <View className="py-8 items-center gap-2">
                  <Text className="text-parchment/40 text-sm text-center">
                    All campaign characters have already been added, or there are none.
                  </Text>
                </View>
              ) : (
                <View className="gap-2">
                  {availableChars.map((char) => (
                    <TouchableOpacity
                      key={char.id}
                      className="bg-white/5 rounded-xl p-3 border border-parchment/10 flex-row items-center justify-between"
                      onPress={() => handleAddCharacter(char)}
                      disabled={isAdding}
                    >
                      <View className="gap-0.5">
                        <Text className="text-parchment font-medium">{char.name}</Text>
                        <Text className="text-parchment/50 text-xs">
                          {[char.race, char.class].filter(Boolean).join(' ')} · HP {char.hp_max} · AC {char.ac}
                        </Text>
                      </View>
                      <View
                        className="rounded-full px-2 py-0.5"
                        style={{
                          backgroundColor: char.type === 'pc' ? 'rgba(16,185,129,0.15)' : 'rgba(139,92,246,0.15)',
                          borderWidth: 1,
                          borderColor: char.type === 'pc' ? 'rgba(16,185,129,0.4)' : 'rgba(139,92,246,0.4)',
                        }}
                      >
                        <Text
                          className="text-xs font-medium"
                          style={{ color: char.type === 'pc' ? '#10B981' : '#8B5CF6' }}
                        >
                          {char.type === 'pc' ? 'PC' : 'NPC'}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </ScrollView>
          ) : (
            <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 360 }}>
              <View className="gap-3">
                <View>
                  <Text className="text-parchment/70 text-xs mb-1 font-medium">Name *</Text>
                  <TextInput
                    className="bg-white/10 text-parchment rounded-lg px-3 py-2.5 text-base border border-parchment/20"
                    placeholder="Goblin Warrior"
                    placeholderTextColor="rgba(245,230,200,0.3)"
                    value={customName}
                    onChangeText={setCustomName}
                    maxLength={80}
                  />
                </View>

                <View>
                  <Text className="text-parchment/70 text-xs mb-1 font-medium">Initiative *</Text>
                  <View className="flex-row gap-2">
                    <TextInput
                      className="flex-1 bg-white/10 text-parchment rounded-lg px-3 py-2.5 text-base border border-parchment/20"
                      placeholder="12"
                      placeholderTextColor="rgba(245,230,200,0.3)"
                      value={customInitiative}
                      onChangeText={setCustomInitiative}
                      keyboardType="number-pad"
                    />
                    <TouchableOpacity
                      className="flex-row items-center gap-1.5 rounded-lg px-3 py-2.5 border border-gold/40"
                      style={{ backgroundColor: 'rgba(201,168,76,0.1)' }}
                      onPress={handleRollInitiative}
                    >
                      <Ionicons name="dice-outline" size={16} color="#c9a84c" />
                      <Text className="text-gold text-sm font-medium">Roll d20</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View className="flex-row gap-3">
                  <View className="flex-1">
                    <Text className="text-parchment/70 text-xs mb-1 font-medium">HP Max</Text>
                    <TextInput
                      className="bg-white/10 text-parchment rounded-lg px-3 py-2.5 text-base border border-parchment/20"
                      placeholder="30"
                      placeholderTextColor="rgba(245,230,200,0.3)"
                      value={customHpMax}
                      onChangeText={setCustomHpMax}
                      keyboardType="number-pad"
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-parchment/70 text-xs mb-1 font-medium">AC</Text>
                    <TextInput
                      className="bg-white/10 text-parchment rounded-lg px-3 py-2.5 text-base border border-parchment/20"
                      placeholder="13"
                      placeholderTextColor="rgba(245,230,200,0.3)"
                      value={customAc}
                      onChangeText={setCustomAc}
                      keyboardType="number-pad"
                    />
                  </View>
                </View>

                <TouchableOpacity
                  className={`rounded-lg py-3 items-center mt-1 ${
                    isAdding || !customName.trim() || !customInitiative ? 'bg-gold/40' : 'bg-gold'
                  }`}
                  onPress={handleAddCustom}
                  disabled={isAdding || !customName.trim() || !customInitiative}
                >
                  {isAdding ? (
                    <ActivityIndicator color="#0f0520" size="small" />
                  ) : (
                    <Text className="text-[#0f0520] font-bold text-base">Add to Combat</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

// ─── Combatant row ─────────────────────────────────────────────────────────────

interface CombatantRowProps {
  combatant: Combatant
  encounterId: string
  isReadOnly: boolean
  isActiveTurn: boolean
  isFirst: boolean
  isLast: boolean
  onConditionPick: (combatant: Combatant) => void
  onMoveUp: () => void
  onMoveDown: () => void
}

function CombatantRow({
  combatant,
  encounterId,
  isReadOnly,
  isActiveTurn,
  isFirst,
  isLast,
  onConditionPick,
  onMoveUp,
  onMoveDown,
}: CombatantRowProps) {
  const updateHP = useUpdateHP()
  const toggleCondition = useToggleCondition()
  const removeCombatant = useRemoveCombatant()

  function handleHP(newHp: number) {
    updateHP.mutate({ id: combatant.id, encounterId, newHp })
  }

  function handleRemoveCondition(condition: string) {
    toggleCondition.mutate({
      id: combatant.id,
      encounterId,
      condition,
      currentConditions: combatant.conditions,
    })
  }

  function handleRemove() {
    Alert.alert(
      'Remove Combatant',
      `Remove ${combatant.name} from this encounter?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeCombatant.mutate({ id: combatant.id, encounterId }),
        },
      ]
    )
  }

  const hpPct = combatant.hp_max > 0 ? combatant.hp_current / combatant.hp_max : 0
  const hpColor = hpPct > 0.5 ? '#10B981' : hpPct > 0.25 ? '#F59E0B' : '#EF4444'

  return (
    <View
      className="rounded-xl overflow-hidden mb-3"
      style={{
        borderWidth: isActiveTurn ? 1.5 : 1,
        borderColor: isActiveTurn ? 'rgba(201,168,76,0.7)' : 'rgba(245,230,200,0.1)',
        backgroundColor: isActiveTurn ? 'rgba(201,168,76,0.06)' : 'rgba(255,255,255,0.05)',
      }}
    >
      {/* Active turn indicator stripe */}
      {isActiveTurn && (
        <View
          className="absolute left-0 top-0 bottom-0 w-1"
          style={{ backgroundColor: '#c9a84c' }}
        />
      )}

      {/* Top row: initiative + name + AC + reorder + remove */}
      <View className={`flex-row items-center px-3 pt-3 pb-2 gap-3 ${isActiveTurn ? 'pl-4' : ''}`}>
        {/* Initiative */}
        <View className="items-center justify-center w-10">
          <Text className="text-gold text-xl font-bold leading-none">{combatant.initiative}</Text>
          <Text className="text-parchment/30 text-[9px] uppercase tracking-wide">Init</Text>
        </View>

        {/* Name + player badge */}
        <View className="flex-1">
          <View className="flex-row items-center gap-2 flex-wrap">
            <Text className="text-parchment font-semibold text-base">{combatant.name}</Text>
            {combatant.is_player && (
              <View
                className="rounded-full px-1.5 py-0.5"
                style={{
                  backgroundColor: 'rgba(16,185,129,0.15)',
                  borderWidth: 1,
                  borderColor: 'rgba(16,185,129,0.4)',
                }}
              >
                <Text className="text-[10px] font-bold" style={{ color: '#10B981' }}>
                  PC
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* AC badge */}
        <View
          className="items-center justify-center w-9 h-9 rounded-lg"
          style={{ borderWidth: 1, borderColor: 'rgba(201,168,76,0.35)', backgroundColor: 'rgba(201,168,76,0.08)' }}
        >
          <Text className="text-gold text-xs font-bold">{combatant.ac}</Text>
          <Text className="text-parchment/30 text-[8px] uppercase">AC</Text>
        </View>

        {/* Reorder arrows */}
        {!isReadOnly && (
          <View className="gap-0.5">
            <TouchableOpacity
              onPress={onMoveUp}
              disabled={isFirst}
              hitSlop={{ top: 4, bottom: 4, left: 6, right: 6 }}
            >
              <Ionicons
                name="chevron-up"
                size={16}
                color={isFirst ? 'rgba(245,230,200,0.15)' : 'rgba(245,230,200,0.5)'}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onMoveDown}
              disabled={isLast}
              hitSlop={{ top: 4, bottom: 4, left: 6, right: 6 }}
            >
              <Ionicons
                name="chevron-down"
                size={16}
                color={isLast ? 'rgba(245,230,200,0.15)' : 'rgba(245,230,200,0.5)'}
              />
            </TouchableOpacity>
          </View>
        )}

        {/* Remove */}
        {!isReadOnly && (
          <TouchableOpacity
            onPress={handleRemove}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Ionicons name="trash-outline" size={18} color="rgba(239,68,68,0.6)" />
          </TouchableOpacity>
        )}
      </View>

      {/* HP tracker */}
      <View className="px-3 pb-2">
        {isReadOnly ? (
          <Text className="text-sm" style={{ color: hpColor }}>
            {combatant.hp_current}
            <Text className="text-parchment/40"> / {combatant.hp_max} HP</Text>
          </Text>
        ) : (
          <HPTracker
            current={combatant.hp_current}
            max={combatant.hp_max}
            onHpChange={handleHP}
          />
        )}
      </View>

      {/* Conditions */}
      {(combatant.conditions.length > 0 || !isReadOnly) && (
        <View className="px-3 pb-3 gap-2">
          {combatant.conditions.length > 0 && (
            <View className="flex-row flex-wrap gap-1.5">
              {combatant.conditions.map((condition) => (
                <ConditionBadge
                  key={condition}
                  condition={condition}
                  onRemove={isReadOnly ? undefined : () => handleRemoveCondition(condition)}
                />
              ))}
            </View>
          )}
          {!isReadOnly && (
            <TouchableOpacity
              className="flex-row items-center gap-1 self-start"
              onPress={() => onConditionPick(combatant)}
              style={{
                backgroundColor: 'rgba(245,230,200,0.05)',
                borderWidth: 1,
                borderColor: 'rgba(245,230,200,0.15)',
                borderRadius: 6,
                paddingHorizontal: 8,
                paddingVertical: 4,
              }}
            >
              <Ionicons name="add" size={12} color="rgba(245,230,200,0.5)" />
              <Text className="text-parchment/50 text-xs">Add Condition</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  )
}

// ─── Main screen ───────────────────────────────────────────────────────────────

export default function CombatTrackerScreen() {
  const { id, encId } = useLocalSearchParams<{ id: string; encId: string }>()

  const { data: encounter, isLoading: loadingEncounter } = useEncounter(encId)
  const { data: combatants, isLoading: loadingCombatants } = useCombatants(encId)
  const { data: characters } = useCharacters(id)

  const updateEncounter = useUpdateEncounter()
  const nextRound = useNextRound()
  const addCombatant = useAddCombatant()
  const reorderCombatants = useReorderCombatants()

  const [addModalVisible, setAddModalVisible] = useState(false)
  const [conditionTarget, setConditionTarget] = useState<Combatant | null>(null)
  const [activeTurnIndex, setActiveTurnIndex] = useState(0)

  const toggleCondition = useToggleCondition()

  const sortedCombatants = [...(combatants ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order || b.initiative - a.initiative
  )

  // Clamp activeTurnIndex when combatants are removed mid-combat
  useEffect(() => {
    if (sortedCombatants.length > 0 && activeTurnIndex >= sortedCombatants.length) {
      setActiveTurnIndex(sortedCombatants.length - 1)
    }
  }, [sortedCombatants.length])

  if (loadingEncounter || loadingCombatants) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color="#c9a84c" />
      </View>
    )
  }

  if (!encounter) {
    return (
      <View className="flex-1 items-center justify-center px-8">
        <Text className="text-parchment/60 text-center">Encounter not found.</Text>
        <TouchableOpacity className="mt-4" onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
      </View>
    )
  }

  const status = encounter.status
  const isCompleted = status === 'completed'
  const isActive = status === 'active'
  const isPlanned = status === 'planned'

  const existingCharacterIds = new Set(
    sortedCombatants.map((c) => c.character_id).filter(Boolean) as string[]
  )

  const activeCombatant = isActive ? sortedCombatants[activeTurnIndex] : null

  function handleStartCombat() {
    setActiveTurnIndex(0)
    updateEncounter.mutate({ id: encId, input: { status: 'active' } })
  }

  function handleEndCombat() {
    Alert.alert('End Combat', 'Mark this encounter as completed?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'End Combat',
        style: 'destructive',
        onPress: () => updateEncounter.mutate({ id: encId, input: { status: 'completed' } }),
      },
    ])
  }

  function handleNextTurn() {
    const next = activeTurnIndex + 1
    if (next >= sortedCombatants.length) {
      setActiveTurnIndex(0)
      nextRound.mutate({ id: encId, currentRound: encounter?.round ?? 0 })
    } else {
      setActiveTurnIndex(next)
    }
  }

  function handleMoveUp(index: number) {
    if (index === 0) return
    const updated = [...sortedCombatants]
    ;[updated[index - 1], updated[index]] = [updated[index], updated[index - 1]]
    reorderCombatants.mutate({
      encounterId: encId,
      updates: updated.map((c, i) => ({ id: c.id, sort_order: i, initiative: c.initiative })),
    })
  }

  function handleMoveDown(index: number) {
    if (index >= sortedCombatants.length - 1) return
    const updated = [...sortedCombatants]
    ;[updated[index], updated[index + 1]] = [updated[index + 1], updated[index]]
    reorderCombatants.mutate({
      encounterId: encId,
      updates: updated.map((c, i) => ({ id: c.id, sort_order: i, initiative: c.initiative })),
    })
  }

  async function handleAddCombatant(input: {
    name: string
    initiative: number
    hp_max: number
    ac: number
    is_player: boolean
    character_id?: string
  }) {
    const sortOrder = sortedCombatants.length
    await addCombatant.mutateAsync({
      encounter_id: encId,
      name: input.name,
      initiative: input.initiative,
      hp_max: input.hp_max,
      hp_current: input.hp_max,
      ac: input.ac,
      is_player: input.is_player,
      character_id: input.character_id,
      sort_order: sortOrder,
    })
  }

  function handleConditionPick(combatant: Combatant) {
    setConditionTarget(combatant)
  }

  function handleSelectCondition(condition: string) {
    if (!conditionTarget) return
    toggleCondition.mutate({
      id: conditionTarget.id,
      encounterId: encId,
      condition,
      currentConditions: conditionTarget.conditions,
    })
    setConditionTarget(null)
  }

  return (
    <View className="flex-1">
      {/* Header */}
      <View className="px-5 pt-5 pb-3">
        <View className="flex-row items-center justify-between mb-3">
          <TouchableOpacity onPress={() => router.back()}>
            <Text className="text-gold text-sm">← Back</Text>
          </TouchableOpacity>
          {!isCompleted && (
            <TouchableOpacity
              onPress={() => router.push(`/(app)/campaigns/${id}/combat/${encId}/edit`)}
            >
              <Ionicons name="pencil" size={18} color="#c9a84c" />
            </TouchableOpacity>
          )}
        </View>

        <Text className="text-parchment text-2xl font-bold" numberOfLines={1}>
          {encounter.name}
        </Text>
        <View className="flex-row items-center gap-3 mt-2">
          <EncounterBadge status={status} />
          {status !== 'planned' && (
            <View
              className="flex-row items-center gap-1 rounded-full px-2 py-0.5"
              style={{
                backgroundColor: 'rgba(201,168,76,0.12)',
                borderWidth: 1,
                borderColor: 'rgba(201,168,76,0.35)',
              }}
            >
              <Text className="text-gold text-xs font-bold">Round {encounter.round}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Completed banner */}
      {isCompleted && (
        <View
          className="mx-5 mb-3 rounded-xl p-4 flex-row items-center gap-3"
          style={{
            backgroundColor: 'rgba(107,114,128,0.15)',
            borderWidth: 1,
            borderColor: 'rgba(107,114,128,0.35)',
          }}
        >
          <Ionicons name="checkmark-circle" size={22} color="#6B7280" />
          <View className="flex-1">
            <Text className="text-parchment font-semibold">Combat Complete</Text>
            <Text className="text-parchment/50 text-xs">
              Ran {encounter.round} round{encounter.round !== 1 ? 's' : ''}
            </Text>
          </View>
          <TouchableOpacity onPress={() => router.back()}>
            <Text className="text-gold text-sm font-medium">Return</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Action bar */}
      {isPlanned && (
        <View className="px-5 mb-3">
          <TouchableOpacity
            className="rounded-xl py-3 items-center"
            style={{ backgroundColor: '#10B981' }}
            onPress={handleStartCombat}
            disabled={updateEncounter.isPending}
          >
            {updateEncounter.isPending ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text className="text-white font-bold text-base">Start Combat</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {isActive && (
        <View className="px-5 mb-3 gap-2">
          {/* Active turn label */}
          {activeCombatant && (
            <View
              className="flex-row items-center gap-2 rounded-lg px-3 py-2"
              style={{ backgroundColor: 'rgba(201,168,76,0.08)', borderWidth: 1, borderColor: 'rgba(201,168,76,0.2)' }}
            >
              <Ionicons name="flash" size={14} color="#c9a84c" />
              <Text className="text-gold text-xs font-semibold flex-1" numberOfLines={1}>
                {activeCombatant.name}'s turn
              </Text>
              <Text className="text-parchment/40 text-xs">
                {activeTurnIndex + 1} / {sortedCombatants.length}
              </Text>
            </View>
          )}

          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 rounded-xl py-3 items-center"
              style={{ backgroundColor: 'rgba(201,168,76,0.15)', borderWidth: 1, borderColor: 'rgba(201,168,76,0.4)' }}
              onPress={handleNextTurn}
              disabled={nextRound.isPending || sortedCombatants.length === 0}
            >
              {nextRound.isPending ? (
                <ActivityIndicator color="#c9a84c" size="small" />
              ) : (
                <Text className="text-gold font-bold text-base">
                  {activeTurnIndex + 1 >= sortedCombatants.length ? 'Next Round →' : 'Next Turn →'}
                </Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              className="rounded-xl py-3 px-4 items-center"
              style={{ backgroundColor: 'rgba(239,68,68,0.12)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.35)' }}
              onPress={handleEndCombat}
              disabled={updateEncounter.isPending}
            >
              <Text className="text-red-400 font-bold text-base">End Combat</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Combatant list */}
      <FlatList
        data={sortedCombatants}
        keyExtractor={(item) => item.id}
        contentContainerClassName="px-5 pb-28"
        ListEmptyComponent={
          <View className="py-10 items-center gap-2">
            <Ionicons name="people-outline" size={36} color="rgba(245,230,200,0.2)" />
            <Text className="text-parchment/40 text-sm text-center">
              No combatants yet. Add your party and enemies.
            </Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <CombatantRow
            combatant={item}
            encounterId={encId}
            isReadOnly={isCompleted}
            isActiveTurn={isActive && index === activeTurnIndex}
            isFirst={index === 0}
            isLast={index === sortedCombatants.length - 1}
            onConditionPick={handleConditionPick}
            onMoveUp={() => handleMoveUp(index)}
            onMoveDown={() => handleMoveDown(index)}
          />
        )}
      />

      {/* Add combatant FAB */}
      {!isCompleted && (
        <TouchableOpacity
          className="absolute bottom-6 right-5 flex-row items-center gap-2 rounded-full px-5 py-3.5"
          style={{
            backgroundColor: '#c9a84c',
            shadowColor: '#c9a84c',
            shadowOpacity: 0.5,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 4 },
            elevation: 6,
          }}
          onPress={() => setAddModalVisible(true)}
        >
          <Ionicons name="person-add" size={18} color="#0f0520" />
          <Text className="text-[#0f0520] font-bold text-sm">Add Combatant</Text>
        </TouchableOpacity>
      )}

      {/* Add combatant modal */}
      <AddCombatantModal
        visible={addModalVisible}
        encounterId={encId}
        campaignCharacters={characters ?? []}
        existingCharacterIds={existingCharacterIds}
        onClose={() => setAddModalVisible(false)}
        onAdd={handleAddCombatant}
      />

      {/* Condition picker */}
      <ConditionPickerModal
        visible={conditionTarget !== null}
        existing={conditionTarget?.conditions ?? []}
        onSelect={handleSelectCondition}
        onClose={() => setConditionTarget(null)}
      />
    </View>
  )
}
