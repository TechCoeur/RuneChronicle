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
  StyleSheet,
  Share,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  useEncounter,
  useCombatants,
  useUpdateEncounter,
  useDeleteEncounter,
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
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

// ─── Condition picker modal ────────────────────────────────────────────────────

interface ConditionPickerProps {
  visible: boolean
  existing: string[]
  onSelect: (condition: string) => void
  onClose: () => void
}

function ConditionPickerModal({ visible, existing, onSelect, onClose }: ConditionPickerProps) {
  const { theme } = useTheme()
  const c = theme.colors
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity
        style={[styles.modalBackdrop]}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={[styles.conditionBox, { backgroundColor: c.surface, borderColor: c.border }]}
        >
          <Text style={[styles.modalTitle, { color: c.text }]}>Add Condition</Text>
          <View style={styles.conditionGrid}>
            {DND_CONDITIONS.map((condition) => {
              const active = existing.includes(condition)
              return (
                <TouchableOpacity
                  key={condition}
                  onPress={() => { onSelect(condition); onClose() }}
                  style={[
                    styles.conditionPill,
                    {
                      backgroundColor: active ? c.danger + '33' : c.primary + '18',
                      borderColor: active ? c.danger + '88' : c.border,
                    },
                  ]}
                >
                  <Text style={[styles.conditionPillText, { color: active ? '#f87171' : c.textMuted }]}>
                    {condition}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
          <TouchableOpacity style={styles.modalCancel} onPress={onClose}>
            <Text style={{ color: c.textMuted, fontSize: 14 }}>Cancel</Text>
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
    name: string; initiative: number; hp_max: number; ac: number
    is_player: boolean; character_id?: string
  }) => Promise<void>
}

function rollD20(): number {
  return Math.floor(Math.random() * 20) + 1
}

function AddCombatantModal({ visible, campaignCharacters, existingCharacterIds, onClose, onAdd }: AddCombatantModalProps) {
  const { theme } = useTheme()
  const c = theme.colors
  const [tab, setTab] = useState<'campaign' | 'custom'>('campaign')
  const [customName, setCustomName] = useState('')
  const [customInitiative, setCustomInitiative] = useState('')
  const [customHpMax, setCustomHpMax] = useState('')
  const [customAc, setCustomAc] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  const availableChars = campaignCharacters.filter((ch) => !existingCharacterIds.has(ch.id))

  async function handleAddCustom() {
    if (!customName.trim()) { Alert.alert('Name required'); return }
    const initiative = parseInt(customInitiative, 10)
    if (isNaN(initiative)) { Alert.alert('Initiative required', 'Enter a valid number.'); return }
    setIsAdding(true)
    try {
      await onAdd({ name: customName.trim(), initiative, hp_max: parseInt(customHpMax, 10) || 0, ac: parseInt(customAc, 10) || 10, is_player: false })
      setCustomName(''); setCustomInitiative(''); setCustomHpMax(''); setCustomAc('')
      onClose()
    } finally { setIsAdding(false) }
  }

  async function handleAddCharacter(character: Character) {
    setIsAdding(true)
    try {
      await onAdd({ name: character.name, initiative: rollD20(), hp_max: character.hp_max, ac: character.ac, is_player: character.type === 'pc', character_id: character.id })
      onClose()
    } finally { setIsAdding(false) }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1, justifyContent: 'flex-end' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }} onPress={onClose} />
        <View style={[styles.addSheet, { backgroundColor: c.surface, borderColor: c.border }]}>
          <View style={[styles.sheetHandle, { backgroundColor: c.border }]} />
          <Text style={[styles.addSheetTitle, { color: c.text }]}>Add Combatant</Text>

          {/* Tab toggle */}
          <View style={[styles.tabRow, { backgroundColor: c.bg }]}>
            {(['campaign', 'custom'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.tabBtn, tab === t && { backgroundColor: c.primary + '33' }]}
                onPress={() => setTab(t)}
              >
                <Text style={[styles.tabBtnText, { color: tab === t ? c.primary : c.textMuted }]}>
                  {t === 'campaign' ? 'From Campaign' : 'Custom'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {tab === 'campaign' ? (
            <ScrollView style={{ maxHeight: 300 }} keyboardShouldPersistTaps="handled">
              {availableChars.length === 0 ? (
                <View style={styles.emptySheet}>
                  <Text style={[styles.emptySheetText, { color: c.textFaint }]}>No available characters to add.</Text>
                </View>
              ) : (
                <View style={{ gap: SPACING.sm }}>
                  {availableChars.map((char) => (
                    <TouchableOpacity
                      key={char.id}
                      style={[styles.charRow, { backgroundColor: c.bg, borderColor: c.border }]}
                      onPress={() => handleAddCharacter(char)}
                      disabled={isAdding}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.charRowName, { color: c.text }]}>{char.name}</Text>
                        <Text style={[styles.charRowSub, { color: c.textMuted }]}>
                          {[char.race, char.class].filter(Boolean).join(' ')} · HP {char.hp_max} · AC {char.ac}
                        </Text>
                      </View>
                      <View style={[styles.typeBadge, { backgroundColor: char.type === 'pc' ? '#10B98122' : c.primary + '22', borderColor: char.type === 'pc' ? '#10B98166' : c.primary + '66' }]}>
                        <Text style={[styles.typeBadgeText, { color: char.type === 'pc' ? '#10B981' : c.primary }]}>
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
              <View style={{ gap: SPACING.md }}>
                <View>
                  <Text style={[styles.inputLabel, { color: c.textMuted }]}>Name *</Text>
                  <TextInput
                    style={[styles.textInput, { backgroundColor: c.bg, borderColor: c.border, color: c.text }]}
                    placeholder="Goblin Warrior"
                    placeholderTextColor={c.textFaint}
                    value={customName}
                    onChangeText={setCustomName}
                    maxLength={80}
                  />
                </View>
                <View>
                  <Text style={[styles.inputLabel, { color: c.textMuted }]}>Initiative *</Text>
                  <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
                    <TextInput
                      style={[styles.textInput, { flex: 1, backgroundColor: c.bg, borderColor: c.border, color: c.text }]}
                      placeholder="12"
                      placeholderTextColor={c.textFaint}
                      value={customInitiative}
                      onChangeText={setCustomInitiative}
                      keyboardType="number-pad"
                    />
                    <TouchableOpacity
                      style={[styles.rollBtn, { backgroundColor: c.primary + '22', borderColor: c.primary + '66' }]}
                      onPress={() => setCustomInitiative(String(rollD20()))}
                    >
                      <Ionicons name="dice-outline" size={16} color={c.primary} />
                      <Text style={[styles.rollBtnText, { color: c.primary }]}>Roll d20</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: SPACING.md }}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.inputLabel, { color: c.textMuted }]}>HP Max</Text>
                    <TextInput style={[styles.textInput, { backgroundColor: c.bg, borderColor: c.border, color: c.text }]} placeholder="30" placeholderTextColor={c.textFaint} value={customHpMax} onChangeText={setCustomHpMax} keyboardType="number-pad" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.inputLabel, { color: c.textMuted }]}>AC</Text>
                    <TextInput style={[styles.textInput, { backgroundColor: c.bg, borderColor: c.border, color: c.text }]} placeholder="13" placeholderTextColor={c.textFaint} value={customAc} onChangeText={setCustomAc} keyboardType="number-pad" />
                  </View>
                </View>
                <TouchableOpacity
                  style={[styles.addBtn, { backgroundColor: !customName.trim() || !customInitiative ? c.primary + '66' : c.primary }]}
                  onPress={handleAddCustom}
                  disabled={isAdding || !customName.trim() || !customInitiative}
                >
                  {isAdding ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.addBtnText}>Add to Combat</Text>}
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

// ─── HP Adjust modal ──────────────────────────────────────────────────────────

interface HPAdjustModalProps {
  visible: boolean
  mode: 'damage' | 'heal'
  combatant: Combatant | null
  onConfirm: (amount: number) => void
  onClose: () => void
}

function HPAdjustModal({ visible, mode, combatant, onConfirm, onClose }: HPAdjustModalProps) {
  const { theme } = useTheme()
  const c = theme.colors
  const [amount, setAmount] = useState('')

  function handleConfirm() {
    const n = parseInt(amount, 10)
    if (!isNaN(n) && n > 0) { onConfirm(n); setAmount(''); onClose() }
  }

  const color = mode === 'damage' ? '#EF4444' : '#22c55e'
  const label = mode === 'damage' ? 'Damage' : 'Heal'

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity activeOpacity={1} style={[styles.hpAdjustBox, { backgroundColor: c.surface, borderColor: c.border }]}>
          <Text style={[styles.modalTitle, { color: c.text }]}>{label}: {combatant?.name}</Text>
          <TextInput
            style={[styles.hpInput, { backgroundColor: c.bg, borderColor: color, color: c.text }]}
            placeholder="Amount"
            placeholderTextColor={c.textFaint}
            value={amount}
            onChangeText={setAmount}
            keyboardType="number-pad"
            autoFocus
          />
          <View style={{ flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md }}>
            <TouchableOpacity style={[styles.hpConfirmBtn, { backgroundColor: color }]} onPress={handleConfirm}>
              <Text style={styles.hpConfirmText}>{label}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.hpCancelBtn, { borderColor: c.border }]} onPress={() => { setAmount(''); onClose() }}>
              <Text style={{ color: c.textMuted, fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  )
}

// ─── Combatant row ─────────────────────────────────────────────────────────────

interface RowProps {
  combatant: Combatant
  index: number
  encounterId: string
  isReadOnly: boolean
  isActiveTurn: boolean
  isExpanded: boolean
  isFirst: boolean
  isLast: boolean
  onPress: () => void
  onConditionPick: (c: Combatant) => void
  onMoveUp: () => void
  onMoveDown: () => void
}

function CombatantRow({ combatant, index, encounterId, isReadOnly, isActiveTurn, isExpanded, isFirst, isLast, onPress, onConditionPick, onMoveUp, onMoveDown }: RowProps) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const updateHP = useUpdateHP()
  const toggleCondition = useToggleCondition()
  const removeCombatant = useRemoveCombatant()

  const hpPct = combatant.hp_max > 0 ? Math.min(combatant.hp_current / combatant.hp_max, 1) : 0
  const hpColor = hpPct > 0.5 ? '#22c55e' : hpPct > 0.25 ? '#F59E0B' : '#EF4444'
  const initials = combatant.name.slice(0, 2).toUpperCase()

  function handleRemove() {
    Alert.alert('Remove Combatant', `Remove ${combatant.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeCombatant.mutate({ id: combatant.id, encounterId }) },
    ])
  }

  return (
    <View style={[
      styles.row,
      { backgroundColor: isActiveTurn ? c.primary + '18' : c.surface, borderColor: isActiveTurn ? c.primary + 'aa' : c.border, borderRadius: b.lg },
    ]}>
      {/* Active left stripe */}
      {isActiveTurn && <View style={[styles.rowStripe, { backgroundColor: c.primary }]} />}

      {/* Main tap row */}
      <TouchableOpacity style={styles.rowMain} onPress={onPress} activeOpacity={0.7}>
        {/* Number */}
        <Text style={[styles.rowNumber, { color: isActiveTurn ? c.primary : c.textFaint }]}>
          {index + 1}
        </Text>

        {/* Avatar circle */}
        <View style={[styles.rowAvatar, { backgroundColor: isActiveTurn ? c.primary + '44' : c.primary + '22', borderColor: isActiveTurn ? c.primary : c.border }]}>
          <Text style={[styles.rowAvatarText, { color: isActiveTurn ? '#fff' : c.primary }]}>{initials}</Text>
        </View>

        {/* Name + subtitle */}
        <View style={styles.rowNameCol}>
          <Text style={[styles.rowName, { color: c.text }]} numberOfLines={1}>{combatant.name}</Text>
          {combatant.is_player && (
            <Text style={[styles.rowSub, { color: c.primary }]}>Player</Text>
          )}
        </View>

        {/* HP */}
        <Text style={[styles.rowHP, { color: hpColor }]}>
          {combatant.hp_current}
          <Text style={{ color: c.textMuted, fontWeight: '400' }}>/{combatant.hp_max}</Text>
        </Text>

        {/* Chevron */}
        <Ionicons name={isExpanded ? 'chevron-down' : 'chevron-forward'} size={16} color={c.textFaint} />
      </TouchableOpacity>

      {/* HP bar */}
      <View style={[styles.rowHpBar, { backgroundColor: c.border }]}>
        <View style={[styles.rowHpFill, { width: `${hpPct * 100}%` as any, backgroundColor: hpColor }]} />
      </View>

      {/* Expanded details */}
      {isExpanded && (
        <View style={[styles.rowExpanded, { borderTopColor: c.border }]}>
          {/* Stats row */}
          <View style={styles.rowStats}>
            <View style={[styles.statChip, { backgroundColor: c.bg, borderColor: c.border }]}>
              <Text style={[styles.statChipVal, { color: c.primary }]}>{combatant.initiative}</Text>
              <Text style={[styles.statChipLabel, { color: c.textFaint }]}>Init</Text>
            </View>
            <View style={[styles.statChip, { backgroundColor: c.bg, borderColor: c.border }]}>
              <Text style={[styles.statChipVal, { color: c.text }]}>{combatant.ac}</Text>
              <Text style={[styles.statChipLabel, { color: c.textFaint }]}>AC</Text>
            </View>
          </View>

          {/* Conditions */}
          {combatant.conditions.length > 0 && (
            <View style={styles.conditionsRow}>
              {combatant.conditions.map((cond) => (
                <ConditionBadge key={cond} condition={cond} onRemove={isReadOnly ? undefined : () => toggleCondition.mutate({ id: combatant.id, encounterId, condition: cond, currentConditions: combatant.conditions })} />
              ))}
            </View>
          )}

          {/* Actions */}
          {!isReadOnly && (
            <View style={styles.rowActions}>
              <TouchableOpacity style={[styles.rowActionBtn, { borderColor: c.border }]} onPress={() => onConditionPick(combatant)}>
                <Ionicons name="add-circle-outline" size={14} color={c.textMuted} />
                <Text style={[styles.rowActionText, { color: c.textMuted }]}>Condition</Text>
              </TouchableOpacity>
              <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
                <TouchableOpacity onPress={onMoveUp} disabled={isFirst} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                  <Ionicons name="chevron-up" size={18} color={isFirst ? c.textFaint : c.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity onPress={onMoveDown} disabled={isLast} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                  <Ionicons name="chevron-down" size={18} color={isLast ? c.textFaint : c.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleRemove} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                  <Ionicons name="trash-outline" size={18} color="#EF444488" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  )
}

// ─── Main screen ───────────────────────────────────────────────────────────────

const ACTION_TYPES = ['Attack', 'Dash', 'Disengage', 'Dodge']

export default function CombatTrackerScreen() {
  const insets = useSafeAreaInsets()
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const { id, encId } = useLocalSearchParams<{ id: string; encId: string }>()

  const { data: encounter, isLoading: loadingEncounter } = useEncounter(encId)
  const { data: combatants, isLoading: loadingCombatants } = useCombatants(encId)
  const { data: characters } = useCharacters(id)

  const updateEncounter = useUpdateEncounter()
  const deleteEncounter = useDeleteEncounter()
  const nextRound = useNextRound()
  const addCombatant = useAddCombatant()
  const reorderCombatants = useReorderCombatants()
  const updateHP = useUpdateHP()
  const toggleCondition = useToggleCondition()

  const [addModalVisible, setAddModalVisible] = useState(false)
  const [conditionTarget, setConditionTarget] = useState<Combatant | null>(null)
  const [activeTurnIndex, setActiveTurnIndex] = useState(0)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [hpModal, setHpModal] = useState<{ mode: 'damage' | 'heal'; combatant: Combatant } | null>(null)
  const [selectedAction, setSelectedAction] = useState<string | null>(null)

  const sortedCombatants = [...(combatants ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order || b.initiative - a.initiative
  )

  useEffect(() => {
    if (sortedCombatants.length > 0 && activeTurnIndex >= sortedCombatants.length) {
      setActiveTurnIndex(sortedCombatants.length - 1)
    }
  }, [sortedCombatants.length])

  if (loadingEncounter || loadingCombatants) {
    return (
      <View style={[styles.fill, { backgroundColor: c.bg, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator color={c.primary} size="large" />
      </View>
    )
  }

  if (!encounter) {
    return (
      <View style={[styles.fill, { backgroundColor: c.bg, justifyContent: 'center', alignItems: 'center', padding: SPACING.xl }]}>
        <Text style={[{ color: c.textMuted, textAlign: 'center', marginBottom: SPACING.md }]}>Encounter not found.</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: c.primary }}>← Back</Text>
        </TouchableOpacity>
      </View>
    )
  }

  const status = encounter.status as EncounterStatus
  const isCompleted = status === 'completed'
  const isActive = status === 'active'
  const isPlanned = status === 'planned'

  const existingCharacterIds = new Set(sortedCombatants.map((c) => c.character_id).filter(Boolean) as string[])
  const activeCombatant = isActive ? sortedCombatants[activeTurnIndex] ?? null : null

  function handleStartCombat() {
    setActiveTurnIndex(0)
    updateEncounter.mutate({ id: encId, input: { status: 'active' } })
  }

  function handleEndCombat() {
    Alert.alert('End Combat', 'Mark this encounter as completed?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'End Combat', style: 'destructive', onPress: () => updateEncounter.mutate({ id: encId, input: { status: 'completed' } }) },
    ])
  }

  function handleDeleteEncounter() {
    const name = encounter?.name ?? 'this encounter'
    Alert.alert('Delete Encounter', `Delete "${name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteEncounter.mutateAsync({ id: encId, campaignId: id })
            router.replace(`/(app)/campaigns/${id}/combat`)
          } catch (err) {
            Alert.alert('Error', (err as Error).message)
          }
        },
      },
    ])
  }

  async function handleShareEncounter() {
    const name = encounter?.name ?? 'Encounter'
    const round = encounter?.round ?? 0
    const encounterUrl = Platform.OS === 'web' && typeof window !== 'undefined'
      ? `${window.location.origin}/campaigns/${id}/combat/${encId}`
      : `Encounter: ${name}`
    try {
      await Share.share({
        message: `Encounter update from RuneChronicle\n${name}\nRound ${round}\n${encounterUrl}`,
      })
    } catch (err) {
      Alert.alert('Share failed', (err as Error).message)
    }
  }

  function handleShortRest() {
    if (sortedCombatants.length === 0) {
      Alert.alert('No combatants', 'Add combatants before using Short Rest.')
      return
    }
    Alert.alert('Short Rest', 'Heal all player combatants for 25% of max HP?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Apply',
        onPress: () => {
          sortedCombatants
            .filter((cmb) => cmb.is_player)
            .forEach((cmb) => {
              const heal = Math.max(1, Math.floor(cmb.hp_max * 0.25))
              const newHp = Math.min(cmb.hp_max, cmb.hp_current + heal)
              updateHP.mutate({ id: cmb.id, encounterId: encId, newHp })
            })
        },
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
    setSelectedAction(null)
  }

  function handleMoveUp(index: number) {
    if (index === 0) return
    const updated = [...sortedCombatants]
    ;[updated[index - 1], updated[index]] = [updated[index], updated[index - 1]]
    reorderCombatants.mutate({ encounterId: encId, updates: updated.map((c, i) => ({ id: c.id, sort_order: i, initiative: c.initiative })) })
  }

  function handleMoveDown(index: number) {
    if (index >= sortedCombatants.length - 1) return
    const updated = [...sortedCombatants]
    ;[updated[index], updated[index + 1]] = [updated[index + 1], updated[index]]
    reorderCombatants.mutate({ encounterId: encId, updates: updated.map((c, i) => ({ id: c.id, sort_order: i, initiative: c.initiative })) })
  }

  async function handleAddCombatant(input: { name: string; initiative: number; hp_max: number; ac: number; is_player: boolean; character_id?: string }) {
    await addCombatant.mutateAsync({
      encounter_id: encId,
      name: input.name,
      initiative: input.initiative,
      hp_max: input.hp_max,
      hp_current: input.hp_max,
      ac: input.ac,
      is_player: input.is_player,
      character_id: input.character_id,
      sort_order: sortedCombatants.length,
    })
  }

  function handleHPAdjust(amount: number) {
    if (!hpModal) return
    const { mode, combatant } = hpModal
    const newHp = mode === 'damage'
      ? Math.max(0, combatant.hp_current - amount)
      : Math.min(combatant.hp_max, combatant.hp_current + amount)
    updateHP.mutate({ id: combatant.id, encounterId: encId, newHp })
  }

  const isLastTurn = activeTurnIndex + 1 >= sortedCombatants.length

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      {/* ── Screen header ── */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.sm, backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="chevron-back" size={22} color={c.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: c.text, fontFamily: theme.fonts.caption.family }]}>
          COMBAT TRACKER
        </Text>
        <TouchableOpacity
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          onPress={() => router.push(`/(app)/campaigns/${id}/combat/${encId}/edit`)}
        >
          <Ionicons name="ellipsis-horizontal" size={22} color={c.textMuted} />
        </TouchableOpacity>
      </View>

      {/* ── Title row ── */}
      <View style={[styles.titleBar, { backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
        <View style={styles.titleRow}>
          <Text style={[styles.pageTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
            {encounter.name}
          </Text>
          {status !== 'planned' && (
            <View style={[styles.roundBadge, { backgroundColor: c.primary + '22', borderColor: c.primary + '66' }]}>
              <Text style={[styles.roundBadgeText, { color: c.primary }]}>Round {encounter.round}</Text>
            </View>
          )}
          {isActive && (
            <TouchableOpacity
              style={[styles.endRoundBtn, { borderColor: '#EF444488' }]}
              onPress={handleEndCombat}
            >
              <Text style={[styles.endRoundText, { color: '#EF4444' }]}>End</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Completed banner inline */}
        {isCompleted && (
          <View style={[styles.completedBanner, { backgroundColor: '#6B728022', borderColor: '#6B728044' }]}>
            <Ionicons name="checkmark-circle" size={16} color="#6B7280" />
            <Text style={[styles.completedText, { color: '#9CA3AF' }]}>
              Combat complete · {encounter.round} round{encounter.round !== 1 ? 's' : ''}
            </Text>
          </View>
        )}
      </View>

      <View style={[styles.utilityRow, { backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
        <TouchableOpacity
          style={[styles.utilityBtn, { borderColor: c.border }]}
          onPress={handleShortRest}
          activeOpacity={0.8}
        >
          <Ionicons name="bed-outline" size={14} color={c.textMuted} />
          <Text style={[styles.utilityBtnText, { color: c.textMuted }]}>Short Rest</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.utilityBtn, { borderColor: c.border }]}
          onPress={handleShareEncounter}
          activeOpacity={0.8}
        >
          <Ionicons name="share-social-outline" size={14} color={c.textMuted} />
          <Text style={[styles.utilityBtnText, { color: c.textMuted }]}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.utilityBtn, { borderColor: c.border }]}
          onPress={() => router.push(`/(app)/campaigns/${id}/combat/${encId}/edit`)}
          activeOpacity={0.8}
        >
          <Ionicons name="settings-outline" size={14} color={c.textMuted} />
          <Text style={[styles.utilityBtnText, { color: c.textMuted }]}>Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.utilityBtn, { borderColor: '#EF444488' }]}
          onPress={handleDeleteEncounter}
          activeOpacity={0.8}
        >
          <Ionicons name="trash-outline" size={14} color="#EF4444" />
          <Text style={[styles.utilityBtnText, { color: '#EF4444' }]}>Delete</Text>
        </TouchableOpacity>
      </View>

      {/* ── Combatant list ── */}
      <FlatList
        data={sortedCombatants}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: isActive ? 200 : 100 }]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={40} color={c.textFaint} />
            <Text style={[styles.emptyText, { color: c.textMuted }]}>No combatants yet</Text>
            <Text style={[styles.emptySub, { color: c.textFaint }]}>Add your party and enemies to start.</Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <CombatantRow
            combatant={item}
            index={index}
            encounterId={encId}
            isReadOnly={isCompleted}
            isActiveTurn={isActive && index === activeTurnIndex}
            isExpanded={expandedId === item.id}
            isFirst={index === 0}
            isLast={index === sortedCombatants.length - 1}
            onPress={() => setExpandedId(expandedId === item.id ? null : item.id)}
            onConditionPick={setConditionTarget}
            onMoveUp={() => handleMoveUp(index)}
            onMoveDown={() => handleMoveDown(index)}
          />
        )}
      />

      {/* ── Add FAB (planned/active) ── */}
      {!isCompleted && (
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: c.primary, bottom: isActive ? 196 : 24 }]}
          onPress={() => setAddModalVisible(true)}
          activeOpacity={0.85}
        >
          <Ionicons name="person-add-outline" size={20} color="#fff" />
          <Text style={styles.fabText}>Add Combatant</Text>
        </TouchableOpacity>
      )}

      {/* ── Start combat bar (planned) ── */}
      {isPlanned && (
        <View style={[styles.bottomBar, { backgroundColor: c.surface, borderTopColor: c.border + '44', paddingBottom: insets.bottom + SPACING.sm }]}>
          <TouchableOpacity
            style={[styles.startBtn, { backgroundColor: '#10B981' }]}
            onPress={handleStartCombat}
            disabled={updateEncounter.isPending}
            activeOpacity={0.85}
          >
            {updateEncounter.isPending
              ? <ActivityIndicator color="#fff" size="small" />
              : <Text style={styles.startBtnText}>Start Combat</Text>}
          </TouchableOpacity>
        </View>
      )}

      {/* ── Active turn panel ── */}
      {isActive && (
        <View style={[styles.actionPanel, { backgroundColor: c.surface, borderTopColor: c.border + '44', paddingBottom: insets.bottom + SPACING.sm }]}>
          {/* Turn label */}
          <View style={styles.turnLabelRow}>
            <View style={[styles.turnDot, { backgroundColor: c.primary }]} />
            <Text style={[styles.turnLabel, { color: c.text, fontFamily: theme.fonts.heading.family }]} numberOfLines={1}>
              {activeCombatant?.name ?? '—'}'s Turn
            </Text>
            <Text style={[styles.turnCount, { color: c.textMuted }]}>
              {activeTurnIndex + 1}/{sortedCombatants.length}
            </Text>
          </View>

          {/* Action type pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.actionPills}>
            {ACTION_TYPES.map((action) => (
              <TouchableOpacity
                key={action}
                style={[
                  styles.actionPill,
                  {
                    backgroundColor: selectedAction === action ? c.primary + '33' : 'transparent',
                    borderColor: selectedAction === action ? c.primary : c.border,
                  },
                ]}
                onPress={() => setSelectedAction(selectedAction === action ? null : action)}
              >
                <Text style={[styles.actionPillText, { color: selectedAction === action ? c.primary : c.textMuted }]}>
                  {action}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Action buttons */}
          <View style={styles.actionBtns}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: c.primary }]}
              onPress={() => router.push('/(app)/tools/dice')}
            >
              <Ionicons name="dice-outline" size={16} color="#fff" />
              <Text style={styles.actionBtnText}>Roll Dice</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#EF4444' }]}
              onPress={() => activeCombatant && setHpModal({ mode: 'damage', combatant: activeCombatant })}
            >
              <Ionicons name="remove-circle-outline" size={16} color="#fff" />
              <Text style={styles.actionBtnText}>Damage</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#22c55e' }]}
              onPress={() => activeCombatant && setHpModal({ mode: 'heal', combatant: activeCombatant })}
            >
              <Ionicons name="add-circle-outline" size={16} color="#fff" />
              <Text style={styles.actionBtnText}>Heal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: c.primary }]}
              onPress={handleNextTurn}
              disabled={nextRound.isPending || sortedCombatants.length === 0}
            >
              {nextRound.isPending
                ? <ActivityIndicator color="#fff" size="small" />
                : <>
                    <Ionicons name="arrow-forward" size={16} color="#fff" />
                    <Text style={styles.actionBtnText}>{isLastTurn ? 'New Round' : 'Next'}</Text>
                  </>}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* ── Modals ── */}
      <AddCombatantModal
        visible={addModalVisible}
        encounterId={encId}
        campaignCharacters={characters ?? []}
        existingCharacterIds={existingCharacterIds}
        onClose={() => setAddModalVisible(false)}
        onAdd={handleAddCombatant}
      />
      <ConditionPickerModal
        visible={conditionTarget !== null}
        existing={conditionTarget?.conditions ?? []}
        onSelect={(cond) => {
          if (!conditionTarget) return
          toggleCondition.mutate({ id: conditionTarget.id, encounterId: encId, condition: cond, currentConditions: conditionTarget.conditions })
          setConditionTarget(null)
        }}
        onClose={() => setConditionTarget(null)}
      />
      <HPAdjustModal
        visible={hpModal !== null}
        mode={hpModal?.mode ?? 'damage'}
        combatant={hpModal?.combatant ?? null}
        onConfirm={handleHPAdjust}
        onClose={() => setHpModal(null)}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  fill:               { flex: 1 },
  // Header
  header:             { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, borderBottomWidth: 1 },
  headerTitle:        { fontSize: 11, fontWeight: '700', letterSpacing: 2.5, textTransform: 'uppercase' },
  // Title bar
  titleBar:           { paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm, paddingBottom: SPACING.md, borderBottomWidth: 1, gap: SPACING.xs },
  titleRow:           { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  pageTitle:          { fontSize: 22, fontWeight: '800', flex: 1 },
  roundBadge:         { borderWidth: 1, borderRadius: 20, paddingHorizontal: SPACING.sm, paddingVertical: 3 },
  roundBadgeText:     { fontSize: 12, fontWeight: '700' },
  endRoundBtn:        { borderWidth: 1, borderRadius: 8, paddingHorizontal: SPACING.sm, paddingVertical: 4 },
  endRoundText:       { fontSize: 12, fontWeight: '700' },
  completedBanner:    { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, borderWidth: 1, borderRadius: 8, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2 },
  completedText:      { fontSize: 13 },
  utilityRow:         { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, borderBottomWidth: 1, flexWrap: 'wrap' },
  utilityBtn:         { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 8, paddingHorizontal: SPACING.sm + 2, paddingVertical: SPACING.xs + 2 },
  utilityBtnText:     { fontSize: 12, fontWeight: '600' },
  // List
  list:               { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md },
  empty:              { alignItems: 'center', paddingTop: 60, gap: SPACING.sm },
  emptyText:          { fontSize: 16, fontWeight: '600' },
  emptySub:           { fontSize: 13, textAlign: 'center' },
  // Row
  row:                { borderWidth: 1, marginBottom: SPACING.sm, overflow: 'hidden' },
  rowStripe:          { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, zIndex: 1 },
  rowMain:            { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingTop: SPACING.md, paddingBottom: SPACING.sm, gap: SPACING.sm },
  rowNumber:          { width: 20, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  rowAvatar:          { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, flexShrink: 0 },
  rowAvatarText:      { fontSize: 14, fontWeight: '800' },
  rowNameCol:         { flex: 1 },
  rowName:            { fontSize: 15, fontWeight: '600' },
  rowSub:             { fontSize: 11, fontWeight: '600', marginTop: 1 },
  rowHP:              { fontSize: 14, fontWeight: '700', flexShrink: 0 },
  rowHpBar:           { height: 3, marginHorizontal: SPACING.md, marginBottom: SPACING.xs, borderRadius: 2, overflow: 'hidden' },
  rowHpFill:          { height: '100%', borderRadius: 2 },
  rowExpanded:        { paddingHorizontal: SPACING.md, paddingBottom: SPACING.md, paddingTop: SPACING.sm, borderTopWidth: 1, gap: SPACING.sm },
  rowStats:           { flexDirection: 'row', gap: SPACING.sm },
  statChip:           { borderWidth: 1, borderRadius: 8, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, alignItems: 'center' },
  statChipVal:        { fontSize: 16, fontWeight: '800' },
  statChipLabel:      { fontSize: 9, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  conditionsRow:      { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  rowActions:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.xs },
  rowActionBtn:       { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: 6, paddingHorizontal: SPACING.sm, paddingVertical: 4 },
  rowActionText:      { fontSize: 12 },
  // FAB
  fab:                { position: 'absolute', right: SPACING.lg, flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm + 2, borderRadius: 24, elevation: 6, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  fabText:            { color: '#fff', fontWeight: '700', fontSize: 14 },
  // Bottom bars
  bottomBar:          { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, borderTopWidth: 1 },
  startBtn:           { borderRadius: 12, paddingVertical: SPACING.md, alignItems: 'center' },
  startBtnText:       { color: '#fff', fontSize: 16, fontWeight: '800' },
  // Action panel
  actionPanel:        { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, borderTopWidth: 1, gap: SPACING.sm },
  turnLabelRow:       { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  turnDot:            { width: 8, height: 8, borderRadius: 4 },
  turnLabel:          { flex: 1, fontSize: 15, fontWeight: '700' },
  turnCount:          { fontSize: 12 },
  actionPills:        { gap: SPACING.sm, paddingBottom: 2 },
  actionPill:         { borderWidth: 1, borderRadius: 20, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2 },
  actionPillText:     { fontSize: 13, fontWeight: '600' },
  actionBtns:         { flexDirection: 'row', gap: SPACING.sm },
  actionBtn:          { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: SPACING.sm + 2, borderRadius: 10 },
  actionBtnText:      { color: '#fff', fontSize: 12, fontWeight: '700' },
  // Modals
  modalBackdrop:      { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center' },
  conditionBox:       { width: 300, borderRadius: 16, padding: SPACING.lg, borderWidth: 1 },
  modalTitle:         { fontSize: 16, fontWeight: '700', marginBottom: SPACING.md },
  conditionGrid:      { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  conditionPill:      { borderWidth: 1, borderRadius: 20, paddingHorizontal: SPACING.sm, paddingVertical: 3 },
  conditionPillText:  { fontSize: 12, fontWeight: '500' },
  modalCancel:        { marginTop: SPACING.md, alignItems: 'center', paddingVertical: SPACING.sm },
  hpAdjustBox:        { width: 280, borderRadius: 16, padding: SPACING.lg, borderWidth: 1 },
  hpInput:            { borderWidth: 2, borderRadius: 10, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, fontSize: 28, fontWeight: '800', textAlign: 'center', marginTop: SPACING.sm },
  hpConfirmBtn:       { flex: 1, paddingVertical: SPACING.sm + 2, borderRadius: 10, alignItems: 'center' },
  hpConfirmText:      { color: '#fff', fontSize: 15, fontWeight: '800' },
  hpCancelBtn:        { flex: 1, paddingVertical: SPACING.sm + 2, borderRadius: 10, alignItems: 'center', borderWidth: 1 },
  // Add sheet
  addSheet:           { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SPACING.lg, borderTopWidth: 1, maxHeight: '85%' },
  sheetHandle:        { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: SPACING.md },
  addSheetTitle:      { fontSize: 18, fontWeight: '800', marginBottom: SPACING.md },
  tabRow:             { flexDirection: 'row', borderRadius: 10, padding: 3, marginBottom: SPACING.md, overflow: 'hidden' },
  tabBtn:             { flex: 1, paddingVertical: SPACING.sm, borderRadius: 8, alignItems: 'center' },
  tabBtnText:         { fontSize: 14, fontWeight: '600' },
  emptySheet:         { paddingVertical: SPACING.xl, alignItems: 'center' },
  emptySheetText:     { fontSize: 13, textAlign: 'center' },
  charRow:            { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 10, padding: SPACING.md, gap: SPACING.sm },
  charRowName:        { fontSize: 15, fontWeight: '600' },
  charRowSub:         { fontSize: 12, marginTop: 2 },
  typeBadge:          { borderWidth: 1, borderRadius: 20, paddingHorizontal: SPACING.sm, paddingVertical: 2 },
  typeBadgeText:      { fontSize: 11, fontWeight: '700' },
  inputLabel:         { fontSize: 12, fontWeight: '600', marginBottom: 4 },
  textInput:          { borderWidth: 1, borderRadius: 8, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, fontSize: 15 },
  rollBtn:            { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 8, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  rollBtnText:        { fontSize: 13, fontWeight: '600' },
  addBtn:             { borderRadius: 10, paddingVertical: SPACING.md, alignItems: 'center' },
  addBtnText:         { color: '#fff', fontSize: 15, fontWeight: '800' },
})
