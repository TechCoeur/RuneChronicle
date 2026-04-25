import { useState, useEffect, useCallback } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator, StyleSheet,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCreateCharacter, useAddCharacterItem, useAddCharacterSpell } from '@runechronicle/api'
import type { CharacterType } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'
import { generateCharacterAvatarUrl } from '@/utils/avatar'
import {
  RACES, CLASSES, computeStats,
  getClassSaveProficiencies, getClassSkillChoices, getInitialSkillProficiencies,
  getDefaultSpellSlots, getDefaultStarterSpells, getSuggestedMaxHp,
  getRaceSkillProficiencies, getStartingItemsForClassAndRace,
  type StatKey, type StartingItem,
} from '@/constants/dnd5e'
import { OptionPickerModal, type PickerOption } from '@/components/OptionPickerModal'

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

export default function NewCharacterScreen() {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const createCharacter = useCreateCharacter()
  const addItem = useAddCharacterItem()
  const addSpell = useAddCharacterSpell()

  const [type, setType] = useState<CharacterType>('pc')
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
    str: '10', dex: '10', con: '10', int: '10', wis: '10', cha: '10',
  })
  const [statsComputed, setStatsComputed] = useState(false)
  const [racePickerOpen, setRacePickerOpen] = useState(false)
  const [classPickerOpen, setClassPickerOpen] = useState(false)
  const [saveProficiencies, setSaveProficiencies] = useState<StatKey[]>([])
  const [skillProficiencies, setSkillProficiencies] = useState<string[]>([])
  const [skillChoiceOptions, setSkillChoiceOptions] = useState<string[]>([])
  const [skillChoiceLimit, setSkillChoiceLimit] = useState(0)
  const [raceSkillProficiencies, setRaceSkillProficiencies] = useState<string[]>([])
  // Starting equipment — keyed by item name; true = will be added
  const [itemsChecked, setItemsChecked] = useState<Record<string, boolean>>({})

  // Reset starting items whenever class/race changes
  useEffect(() => {
    const startingItems = getStartingItemsForClassAndRace(charClass || undefined, race || undefined)
    if (startingItems.length > 0) {
      const defaultsChecked: Record<string, boolean> = {}
      startingItems.forEach((item) => { defaultsChecked[item.name] = true })
      setItemsChecked(defaultsChecked)
    } else {
      setItemsChecked({})
    }
  }, [charClass, race])

  // Auto-compute stats whenever class, race, or level changes
  const autoCompute = useCallback(() => {
    if (!charClass && !race) return
    const lvl = Math.max(1, parseInt(level, 10) || 1)
    const computed = computeStats(charClass || undefined, race || undefined, lvl)
    setStats({
      str: String(computed.str), dex: String(computed.dex), con: String(computed.con),
      int: String(computed.int), wis: String(computed.wis), cha: String(computed.cha),
    })
    // Auto-fill speed from race if empty
    const raceData = RACES.find((r) => r.name === race)
    if (raceData) setSpeed(String(raceData.speed))
    setStatsComputed(true)
  }, [charClass, race, level])

  useEffect(() => {
    if (charClass || race) autoCompute()
  }, [charClass, race, level])

  // Auto-fill class proficiency defaults
  useEffect(() => {
    if (type !== 'pc') {
      setSaveProficiencies([])
      setSkillProficiencies([])
      setSkillChoiceOptions([])
      setSkillChoiceLimit(0)
      return
    }
    const saves = getClassSaveProficiencies(charClass)
    const choices = getClassSkillChoices(charClass)
    const raceSkills = getRaceSkillProficiencies(race)
    const defaultClassSkills = getInitialSkillProficiencies(charClass)
    setSaveProficiencies(saves)
    setSkillChoiceOptions(choices.options)
    setSkillChoiceLimit(choices.choose)
    setRaceSkillProficiencies(raceSkills)
    setSkillProficiencies([...new Set([...defaultClassSkills, ...raceSkills])])
  }, [type, charClass, race])

  // Auto-suggest HP from class hit die, level, and CON modifier.
  useEffect(() => {
    if (type !== 'pc') return
    if (hpManuallyEdited && hpMax !== '') return
    const suggested = getSuggestedMaxHp(charClass || undefined, parseLevel(level), parseStat(stats.con))
    if (suggested !== null) setHpMax(String(suggested))
  }, [type, hpManuallyEdited, hpMax, charClass, level, stats.con])

  function setStat(key: StatKey, value: string) {
    setStats((prev) => ({ ...prev, [key]: value }))
    setStatsComputed(false)
  }

  function parseStat(v: string) { const n = parseInt(v, 10); return isNaN(n) ? 10 : Math.max(1, Math.min(30, n)) }
  function parseLevel(v: string) { const n = parseInt(v, 10); return isNaN(n) ? 1 : Math.max(1, Math.min(20, n)) }
  function parseNum(v: string, fb: number) { const n = parseInt(v, 10); return isNaN(n) ? fb : Math.max(0, n) }

  function toggleSkillProficiency(skill: string) {
    if (raceSkillProficiencies.includes(skill)) {
      Alert.alert('Racial Proficiency', `${skill} is granted by your selected race.`)
      return
    }
    const isSelected = skillProficiencies.includes(skill)
    if (isSelected) {
      setSkillProficiencies((prev) => prev.filter((s) => s !== skill))
      return
    }
    const selectedClassSkills = skillProficiencies.filter((s) => skillChoiceOptions.includes(s) && !raceSkillProficiencies.includes(s)).length
    if (selectedClassSkills >= skillChoiceLimit) {
      Alert.alert('Skill Limit', `You can select up to ${skillChoiceLimit} class skills.`)
      return
    }
    setSkillProficiencies((prev) => [...prev, skill])
  }

  async function handleSubmit() {
    if (!name.trim()) { Alert.alert('Validation', 'Character name is required.'); return }
    try {
      const character = await createCharacter.mutateAsync({
        name: name.trim(), type,
        race: race.trim() || undefined,
        class: type === 'pc' ? charClass.trim() || undefined : undefined,
        level: type === 'pc' ? parseLevel(level) : 1,
        image_url: generateCharacterAvatarUrl({
          name: name.trim(),
          race: race.trim() || undefined,
          class: type === 'pc' ? charClass.trim() || undefined : undefined,
          level: type === 'pc' ? parseLevel(level) : 1,
        }),
        hp_max: parseNum(hpMax, 10), hp_current: parseNum(hpMax, 10),
        ac: parseNum(ac, 10), speed: parseNum(speed, 30),
        description: description.trim() || undefined,
        save_proficiencies: type === 'pc' ? saveProficiencies : [],
        skill_proficiencies: type === 'pc' ? skillProficiencies : [],
        spell_slots: type === 'pc' ? getDefaultSpellSlots(charClass || undefined, parseLevel(level)) : [],
        stats: {
          str: parseStat(stats.str), dex: parseStat(stats.dex),
          con: parseStat(stats.con), int: parseStat(stats.int),
          wis: parseStat(stats.wis), cha: parseStat(stats.cha),
        },
        is_alive: true,
      })

      // Seed class/race-appropriate inventory and starter spells
      if (type === 'pc') {
        const startingItems = getStartingItemsForClassAndRace(charClass || undefined, race || undefined)
        const toAdd = startingItems.filter((item) => itemsChecked[item.name] !== false)
        const starterSpells = getDefaultStarterSpells(charClass || undefined, parseLevel(level))
        const seedResults = await Promise.allSettled([
          ...toAdd.map((item: StartingItem) =>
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

  const inputStyle = [styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.surface }]
  const labelStyle = [styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]
  const sectionStyle = [styles.section, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]

  // Picker trigger button style
  function PickerTrigger({ label, value, placeholder, onPress }: {
    label: string; value: string; placeholder: string; onPress: () => void
  }) {
    return (
      <View>
        <Text style={labelStyle}>{label}</Text>
        <TouchableOpacity
          style={[styles.pickerTrigger, { borderColor: value ? c.goldMid + '88' : c.border, borderRadius: b.md, backgroundColor: c.surface }]}
          onPress={onPress}
          activeOpacity={0.8}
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

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={16} color={c.goldMid} />
            <Text style={[styles.backText, { color: c.goldMid }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.screenTitle, { color: c.gem, fontFamily: theme.fonts.heading.family }]}>
            New Character
          </Text>
        </View>

        {/* Type toggle */}
        <View style={[styles.typeToggle, { backgroundColor: c.panel, borderColor: c.border, borderRadius: b.lg }]}>
          {(['pc', 'npc'] as CharacterType[]).map((t) => {
            const active = type === t
            return (
              <TouchableOpacity
                key={t}
                style={[styles.typeBtn, active && { backgroundColor: c.goldMid + '28', borderColor: c.goldMid, borderRadius: b.md }]}
                onPress={() => setType(t)}
              >
                <Text style={[styles.typeBtnText, { color: active ? c.goldMid : c.textMuted, fontFamily: theme.fonts.btn.family }]}>
                  {t === 'pc' ? 'Player Character' : 'NPC'}
                </Text>
              </TouchableOpacity>
            )
          })}
        </View>

        {/* ── Basic Info ── */}
        <View style={sectionStyle}>
          <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.title.family }]}>Basic Info</Text>

          <Text style={labelStyle}>Name <Text style={{ color: c.danger }}>*</Text></Text>
          <TextInput style={inputStyle} value={name} onChangeText={setName}
            placeholder="Character name" placeholderTextColor={c.textFaint} maxLength={100} />

          {/* Race picker */}
          <View style={styles.mt}>
            <PickerTrigger label="Race" value={race} placeholder="Select a race…" onPress={() => setRacePickerOpen(true)} />
          </View>

          {type === 'pc' && (
            <>
              {/* Class picker */}
              <View style={styles.mt}>
                <PickerTrigger label="Class" value={charClass} placeholder="Select a class…" onPress={() => setClassPickerOpen(true)} />
              </View>

              <View style={styles.mt}>
                <Text style={labelStyle}>Level</Text>
                <TextInput style={inputStyle} value={level}
                  onChangeText={(v) => { setLevel(v) }}
                  placeholder="1" placeholderTextColor={c.textFaint} keyboardType="numeric" />
              </View>
            </>
          )}

          {/* HP, AC, Speed */}
          <View style={styles.triRow}>
            <View style={styles.triCol}>
              <Text style={labelStyle}>HP Max</Text>
              <TextInput style={inputStyle} value={hpMax}
                onChangeText={(v) => { setHpMax(v); setHpManuallyEdited(true) }}
                placeholder="e.g. 28" placeholderTextColor={c.textFaint} keyboardType="numeric" />
            </View>
            <View style={styles.triCol}>
              <Text style={labelStyle}>AC</Text>
              <TextInput style={inputStyle} value={ac} onChangeText={setAc}
                placeholder="10" placeholderTextColor={c.textFaint} keyboardType="numeric" />
            </View>
            <View style={styles.triCol}>
              <Text style={labelStyle}>Speed (ft)</Text>
              <TextInput style={inputStyle} value={speed} onChangeText={setSpeed}
                placeholder="30" placeholderTextColor={c.textFaint} keyboardType="numeric" />
            </View>
          </View>

          <View style={styles.mt}>
            <Text style={labelStyle}>Description</Text>
            <TextInput style={[inputStyle, styles.textarea]} value={description} onChangeText={setDescription}
              placeholder="Appearance, personality, backstory…" placeholderTextColor={c.textFaint}
              multiline textAlignVertical="top" maxLength={1000} />
          </View>
        </View>

        {/* ── Ability Scores ── */}
        <View style={sectionStyle}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.title.family }]}>
                Ability Scores
              </Text>
              {statsComputed && (charClass || race) ? (
                <Text style={[styles.computedNote, { color: c.success }]}>
                  ✦ Standard Array · {charClass || '?'}{race ? ` · ${race}` : ''}{type === 'pc' ? ` · Lv ${level}` : ''}
                </Text>
              ) : (
                <Text style={[styles.computedNote, { color: c.textFaint }]}>
                  {charClass || race ? 'Tap ↻ to recalculate' : 'Select race & class to auto-fill'}
                </Text>
              )}
            </View>
            {(charClass || race) && (
              <TouchableOpacity
                style={[styles.recalcBtn, { borderColor: c.goldMid + '66', borderRadius: b.full }]}
                onPress={autoCompute}
              >
                <Ionicons name="refresh" size={14} color={c.goldMid} />
                <Text style={[styles.recalcText, { color: c.goldMid, fontFamily: theme.fonts.caption.family }]}>
                  Recalc
                </Text>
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
                    value={stats[key]}
                    onChangeText={(v) => setStat(key, v)}
                    keyboardType="numeric"
                    maxLength={2}
                    textAlign="center"
                  />
                  <Text style={[styles.statMod, { color: color, fontFamily: theme.fonts.caption.family }]}>
                    {mod}
                  </Text>
                </View>
              )
            })}
          </View>
        </View>

        {/* ── Starting Equipment ── */}
        {type === 'pc' && charClass !== '' && (
          <View style={sectionStyle}>
            <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.title.family }]}>Proficiencies</Text>

            <Text style={[styles.label, { color: c.textMuted, marginTop: 4 }]}>Saving Throws</Text>
            <View style={styles.proficiencyWrap}>
              {saveProficiencies.length === 0 ? (
                <Text style={[styles.itemDesc, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>No class save proficiencies found.</Text>
              ) : saveProficiencies.map((save) => (
                <View key={save} style={[styles.profChip, { borderColor: c.primary + '55', backgroundColor: c.primary + '14', borderRadius: b.full }]}>
                  <Text style={[styles.profChipText, { color: c.primary, fontFamily: theme.fonts.caption.family }]}>{save.toUpperCase()}</Text>
                </View>
              ))}
            </View>

            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.label, { color: c.textMuted, marginTop: 8 }]}>Skills ({skillProficiencies.filter((s) => skillChoiceOptions.includes(s)).length}/{skillChoiceLimit})</Text>
            </View>
            <View style={styles.proficiencyWrap}>
              {skillChoiceOptions.length === 0 ? (
                <Text style={[styles.itemDesc, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>No class skill choices found.</Text>
              ) : skillChoiceOptions.map((skill) => {
                const checked = skillProficiencies.includes(skill)
                return (
                  <TouchableOpacity
                    key={skill}
                    style={[styles.profChip, {
                      borderColor: checked ? c.goldMid : c.border,
                      backgroundColor: checked ? c.goldMid + '22' : c.bg,
                      borderRadius: b.full,
                    }]}
                    onPress={() => toggleSkillProficiency(skill)}
                  >
                    <Text style={[styles.profChipText, { color: checked ? c.goldMid : c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                      {checked ? '✓ ' : ''}{skill}
                    </Text>
                  </TouchableOpacity>
                )
              })}
            </View>
          </View>
        )}

        {/* ── Starting Equipment ── */}
        {type === 'pc' && charClass !== '' && (() => {
          const startingItems = getStartingItemsForClassAndRace(charClass || undefined, race || undefined)
          if (startingItems.length === 0) return null
          const checkedCount = startingItems.filter((i) => itemsChecked[i.name] !== false).length
          return (
            <View style={sectionStyle}>
              <View style={styles.sectionHeaderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.title.family }]}>
                    Starting Equipment
                  </Text>
                  <Text style={[styles.computedNote, { color: c.textFaint }]}>
                    {checkedCount} of {startingItems.length} items selected (class + race defaults)
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    const allChecked = startingItems.every((i) => itemsChecked[i.name] !== false)
                    const next: Record<string, boolean> = {}
                    startingItems.forEach((i) => { next[i.name] = !allChecked })
                    setItemsChecked(next)
                  }}
                  style={[styles.recalcBtn, { borderColor: c.goldMid + '66', borderRadius: b.full }]}
                >
                  <Text style={[styles.recalcText, { color: c.goldMid, fontFamily: theme.fonts.caption.family }]}>
                    {startingItems.every((i) => itemsChecked[i.name] !== false) ? 'Deselect All' : 'Select All'}
                  </Text>
                </TouchableOpacity>
              </View>

              {startingItems.map((item) => {
                const checked = itemsChecked[item.name] !== false
                return (
                  <TouchableOpacity
                    key={item.name}
                    style={[
                      styles.itemRow,
                      {
                        backgroundColor: checked ? c.goldMid + '10' : c.bg,
                        borderColor: checked ? c.goldMid + '44' : c.border,
                        borderRadius: b.md,
                      },
                    ]}
                    onPress={() => setItemsChecked((prev) => ({ ...prev, [item.name]: !checked }))}
                    activeOpacity={0.7}
                  >
                    {/* Checkbox */}
                    <View style={[
                      styles.itemCheckbox,
                      {
                        backgroundColor: checked ? c.goldMid : 'transparent',
                        borderColor: checked ? c.goldMid : c.border,
                        borderRadius: b.sm,
                      },
                    ]}>
                      {checked && <Text style={styles.itemCheckmark}>✓</Text>}
                    </View>

                    <View style={styles.itemInfo}>
                      <Text style={[styles.itemName, { color: checked ? c.text : c.textMuted, fontFamily: theme.fonts.body.family }]}>
                        {item.quantity > 1 ? `${item.name} ×${item.quantity}` : item.name}
                      </Text>
                      {item.description && (
                        <Text style={[styles.itemDesc, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]} numberOfLines={1}>
                          {item.description}
                        </Text>
                      )}
                    </View>
                  </TouchableOpacity>
                )
              })}
            </View>
          )
        })()}

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: (createCharacter.isPending || addItem.isPending || addSpell.isPending) ? c.goldMid + '66' : c.goldMid, borderRadius: b.lg }]}
          onPress={handleSubmit} disabled={createCharacter.isPending || addItem.isPending || addSpell.isPending} activeOpacity={0.85}
        >
          {(createCharacter.isPending || addItem.isPending || addSpell.isPending)
            ? <ActivityIndicator color={c.bg} />
            : <Text style={[styles.submitText, { color: c.bg, fontFamily: theme.fonts.btn.family }]}>Create Character</Text>
          }
        </TouchableOpacity>
      </ScrollView>

      {/* Pickers */}
      <OptionPickerModal
        visible={racePickerOpen}
        title="Choose Race"
        options={RACE_OPTIONS}
        selected={race}
        onSelect={setRace}
        onClose={() => setRacePickerOpen(false)}
      />
      <OptionPickerModal
        visible={classPickerOpen}
        title="Choose Class"
        options={CLASS_OPTIONS}
        selected={charClass}
        onSelect={setCharClass}
        onClose={() => setClassPickerOpen(false)}
      />
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex:             { flex: 1 },
  scroll:           { paddingBottom: SPACING.xxxl },
  header:           { paddingHorizontal: SPACING.lg, paddingTop: SPACING.xl + 24, paddingBottom: SPACING.md, gap: SPACING.sm },
  backBtn:          { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText:         { fontSize: 13 },
  screenTitle:      { fontSize: 26, fontWeight: '800', letterSpacing: 1 },
  typeToggle:       { flexDirection: 'row', marginHorizontal: SPACING.lg, marginBottom: SPACING.md, borderWidth: 1, padding: 4, gap: 4 },
  typeBtn:          { flex: 1, paddingVertical: SPACING.sm + 2, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  typeBtnText:      { fontSize: 13, fontWeight: '600' },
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
  triRow:           { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  triCol:           { flex: 1 },
  statsGrid:        { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  statCell:         { width: '30%', flexGrow: 1, borderWidth: 1, overflow: 'hidden', alignItems: 'center', paddingBottom: SPACING.sm },
  statColorBar:     { width: '100%', height: 4, marginBottom: SPACING.xs },
  statLabelText:    { fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 2 },
  statInput:        { fontSize: 22, fontWeight: '700', width: '80%', textAlign: 'center', paddingVertical: 2 },
  statMod:          { fontSize: 11, fontWeight: '700' },
  submitBtn:        { marginHorizontal: SPACING.lg, paddingVertical: SPACING.md + 2, alignItems: 'center' },
  submitText:       { fontSize: 15, fontWeight: '700', letterSpacing: 1 },
  // Starting equipment
  itemRow:          { flexDirection: 'row', alignItems: 'center', borderWidth: 1, paddingHorizontal: SPACING.sm, paddingVertical: SPACING.sm, marginTop: SPACING.xs },
  itemCheckbox:     { width: 20, height: 20, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.sm, flexShrink: 0 },
  itemCheckmark:    { fontSize: 12, color: '#fff', fontWeight: '700' },
  proficiencyWrap:  { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs, marginBottom: SPACING.xs },
  profChip:         { borderWidth: 1, paddingHorizontal: SPACING.sm, paddingVertical: 6 },
  profChipText:     { fontSize: 11, letterSpacing: 0.3 },
  itemInfo:         { flex: 1 },
  itemName:         { fontSize: 13, fontWeight: '600' },
  itemDesc:         { fontSize: 10, marginTop: 1, letterSpacing: 0.2 },
})
