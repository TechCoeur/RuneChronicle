import { useState, useEffect } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator, Switch, StyleSheet,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCharacter, useUpdateCharacter, useDeleteCharacter } from '@runechronicle/api'
import type { CharacterType } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

const STAT_KEYS = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const
const STAT_LABELS: Record<typeof STAT_KEYS[number], string> = {
  str: 'STR', dex: 'DEX', con: 'CON', int: 'INT', wis: 'WIS', cha: 'CHA',
}
const ABILITY_COLORS: Record<string, string> = {
  str: '#EF4444', dex: '#22C55E', con: '#F97316',
  int: '#3B82F6', wis: '#14B8A6', cha: '#A855F7',
}

type StatKey = typeof STAT_KEYS[number]
type StatsState = Record<StatKey, string>

export default function EditCharacterScreen() {
  const { charId } = useLocalSearchParams<{ charId: string }>()
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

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
    str: '10', dex: '10', con: '10', int: '10', wis: '10', cha: '10',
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
        str: String(character.stats.str), dex: String(character.stats.dex),
        con: String(character.stats.con), int: String(character.stats.int),
        wis: String(character.stats.wis), cha: String(character.stats.cha),
      })
      setHydrated(true)
    }
  }, [character, hydrated])

  function setStat(key: StatKey, value: string) {
    setStats((prev) => ({ ...prev, [key]: value }))
  }
  function parseStat(v: string) { const n = parseInt(v, 10); return isNaN(n) ? 10 : Math.max(1, Math.min(30, n)) }
  function parseLevel(v: string) { const n = parseInt(v, 10); return isNaN(n) ? 1 : Math.max(1, Math.min(100, n)) }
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
          ac: parseNum(ac, 10),
          speed: parseNum(speed, 30),
          description: description.trim() || undefined,
          background: background.trim() || undefined,
          notes: notes.trim() || undefined,
          is_alive: isAlive,
          stats: {
            str: parseStat(stats.str), dex: parseStat(stats.dex),
            con: parseStat(stats.con), int: parseStat(stats.int),
            wis: parseStat(stats.wis), cha: parseStat(stats.cha),
          },
        },
      })
      router.back()
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  function handleDelete() {
    Alert.alert(
      'Delete Character',
      `Are you sure you want to delete "${character?.name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            try {
              await deleteCharacter.mutateAsync({ id: charId, campaignId: '' })
              router.dismiss(2)
            } catch (err) {
              Alert.alert('Error', (err as Error).message)
            }
          },
        },
      ]
    )
  }

  if (isLoading || !hydrated) {
    return (
      <View style={[styles.center, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.goldMid} size="large" />
      </View>
    )
  }

  const inputStyle = [styles.input, {
    color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.surface,
    fontFamily: theme.fonts.body.family,
  }]
  const labelStyle = [styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]
  const sectionStyle = [styles.section, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]
  const sectionTitleStyle = [styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.title.family }]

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
            Edit Character
          </Text>
          {/* Type badge — read only */}
          <View style={[styles.typeBadge, {
            backgroundColor: type === 'pc' ? '#3B82F622' : '#F9731622',
            borderColor: type === 'pc' ? '#3B82F666' : '#F9731666',
            borderRadius: b.full,
          }]}>
            <Text style={[styles.typeBadgeText, { color: type === 'pc' ? '#3B82F6' : '#F97316' }]}>
              {type === 'pc' ? 'Player Character' : 'NPC'}
            </Text>
          </View>
        </View>

        {/* ── Basic Info ── */}
        <View style={sectionStyle}>
          <Text style={sectionTitleStyle}>Basic Info</Text>

          <Text style={labelStyle}>Name <Text style={{ color: c.danger }}>*</Text></Text>
          <TextInput style={inputStyle} value={name} onChangeText={setName}
            placeholder="Character name" placeholderTextColor={c.textFaint} maxLength={100} />

          <Text style={[labelStyle, styles.mt]}>Race</Text>
          <TextInput style={inputStyle} value={race} onChangeText={setRace}
            placeholder={type === 'pc' ? 'e.g. Half-Elf' : 'e.g. Goblin'}
            placeholderTextColor={c.textFaint} maxLength={60} />

          {type === 'pc' && (
            <>
              <Text style={[labelStyle, styles.mt]}>Class</Text>
              <TextInput style={inputStyle} value={charClass} onChangeText={setCharClass}
                placeholder="e.g. Fighter, Wizard" placeholderTextColor={c.textFaint} maxLength={60} />

              <Text style={[labelStyle, styles.mt]}>Level</Text>
              <TextInput style={inputStyle} value={level} onChangeText={setLevel}
                placeholder="1" placeholderTextColor={c.textFaint} keyboardType="numeric" />
            </>
          )}

          {/* HP row */}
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

          {/* AC + Speed row */}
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

          {/* Is Alive toggle */}
          <View style={[styles.toggleRow, { borderTopColor: c.border }]}>
            <View>
              <Text style={[styles.toggleLabel, { color: c.text }]}>Is Alive</Text>
              <Text style={[styles.toggleSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                Deceased characters show a skull indicator
              </Text>
            </View>
            <Switch
              value={isAlive}
              onValueChange={setIsAlive}
              trackColor={{ false: 'rgba(239,68,68,0.3)', true: 'rgba(16,185,129,0.4)' }}
              thumbColor={isAlive ? '#10B981' : '#EF4444'}
            />
          </View>
        </View>

        {/* ── Ability Scores ── */}
        <View style={sectionStyle}>
          <Text style={sectionTitleStyle}>Ability Scores</Text>
          <View style={styles.statsGrid}>
            {STAT_KEYS.map((key) => {
              const color = ABILITY_COLORS[key]
              return (
                <View key={key} style={[styles.statCell, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]}>
                  <View style={[styles.statColorBar, { backgroundColor: color }]} />
                  <Text style={[styles.statLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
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
                </View>
              )
            })}
          </View>
        </View>

        {/* ── Lore ── */}
        <View style={sectionStyle}>
          <Text style={sectionTitleStyle}>Lore</Text>

          <Text style={labelStyle}>Description</Text>
          <TextInput style={[inputStyle, styles.textarea]} value={description} onChangeText={setDescription}
            placeholder="Appearance, personality..." placeholderTextColor={c.textFaint}
            multiline textAlignVertical="top" maxLength={1000} />

          <Text style={[labelStyle, styles.mt]}>Background</Text>
          <TextInput style={[inputStyle, styles.textarea]} value={background} onChangeText={setBackground}
            placeholder="Character history and backstory..." placeholderTextColor={c.textFaint}
            multiline textAlignVertical="top" maxLength={2000} />

          <Text style={[labelStyle, styles.mt]}>Notes</Text>
          <TextInput style={[inputStyle, styles.textarea]} value={notes} onChangeText={setNotes}
            placeholder="Player notes, reminders..." placeholderTextColor={c.textFaint}
            multiline textAlignVertical="top" maxLength={2000} />
        </View>

        {/* ── Save ── */}
        <TouchableOpacity
          style={[styles.saveBtn, {
            backgroundColor: updateCharacter.isPending ? c.goldMid + '66' : c.goldMid,
            borderRadius: b.lg,
          }]}
          onPress={handleSave}
          disabled={updateCharacter.isPending}
          activeOpacity={0.85}
        >
          {updateCharacter.isPending
            ? <ActivityIndicator color={c.bg} />
            : <Text style={[styles.saveBtnText, { color: c.bg, fontFamily: theme.fonts.btn.family }]}>Save Changes</Text>
          }
        </TouchableOpacity>

        {/* ── Delete ── */}
        <TouchableOpacity
          style={[styles.deleteBtn, { borderColor: c.danger + '55', backgroundColor: c.danger + '11', borderRadius: b.lg }]}
          onPress={handleDelete}
          disabled={deleteCharacter.isPending}
          activeOpacity={0.8}
        >
          {deleteCharacter.isPending
            ? <ActivityIndicator color={c.danger} />
            : (
              <View style={styles.deleteBtnInner}>
                <Ionicons name="trash-outline" size={15} color={c.danger} />
                <Text style={[styles.deleteBtnText, { color: c.danger, fontFamily: theme.fonts.btn.family }]}>
                  Delete Character
                </Text>
              </View>
            )
          }
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex:           { flex: 1 },
  center:         { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll:         { paddingBottom: SPACING.xxxl },
  header:         { paddingHorizontal: SPACING.lg, paddingTop: SPACING.xl + 24, paddingBottom: SPACING.md, gap: SPACING.sm },
  backBtn:        { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText:       { fontSize: 13 },
  screenTitle:    { fontSize: 26, fontWeight: '800', letterSpacing: 1 },
  typeBadge:      { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: 4, alignSelf: 'flex-start' },
  typeBadgeText:  { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  section:        { marginHorizontal: SPACING.lg, marginBottom: SPACING.md, padding: SPACING.lg, borderWidth: 1, gap: SPACING.xs },
  sectionTitle:   { fontSize: 15, fontWeight: '700', marginBottom: SPACING.sm },
  label:          { fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 },
  mt:             { marginTop: SPACING.sm },
  input:          { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: 11, fontSize: 14 },
  textarea:       { minHeight: 90, paddingTop: 10 },
  twoRow:         { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  twoCol:         { flex: 1, gap: SPACING.xs },
  toggleRow:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.md, paddingTop: SPACING.md, borderTopWidth: 1 },
  toggleLabel:    { fontSize: 14, fontWeight: '600' },
  toggleSub:      { fontSize: 10, letterSpacing: 0.5, marginTop: 2 },
  statsGrid:      { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  statCell:       { width: '30%', flexGrow: 1, borderWidth: 1, overflow: 'hidden', alignItems: 'center', paddingBottom: SPACING.sm },
  statColorBar:   { width: '100%', height: 4, marginBottom: SPACING.xs },
  statLabel:      { fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 2 },
  statInput:      { fontSize: 22, fontWeight: '700', width: '80%', textAlign: 'center', paddingVertical: 4 },
  saveBtn:        { marginHorizontal: SPACING.lg, paddingVertical: SPACING.md + 2, alignItems: 'center', marginBottom: SPACING.md },
  saveBtnText:    { fontSize: 15, fontWeight: '700', letterSpacing: 1 },
  deleteBtn:      { marginHorizontal: SPACING.lg, paddingVertical: SPACING.md + 2, alignItems: 'center', borderWidth: 1 },
  deleteBtnInner: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  deleteBtnText:  { fontSize: 15, fontWeight: '600', letterSpacing: 0.5 },
})
