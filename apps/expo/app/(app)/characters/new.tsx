import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator, StyleSheet,
} from 'react-native'
import { router } from 'expo-router'
import { useCreateCharacter } from '@runechronicle/api'
import type { CharacterType } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

const TYPE_TABS: { key: CharacterType; label: string }[] = [
  { key: 'pc',  label: 'Player Character' },
  { key: 'npc', label: 'NPC' },
]

const STAT_KEYS = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const
const STAT_LABELS: Record<typeof STAT_KEYS[number], string> = {
  str: 'STR', dex: 'DEX', con: 'CON', int: 'INT', wis: 'WIS', cha: 'CHA',
}
type StatKey = typeof STAT_KEYS[number]
type StatsState = Record<StatKey, string>

export default function NewCharacterScreen() {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const createCharacter = useCreateCharacter()

  const [type, setType] = useState<CharacterType>('pc')
  const [name, setName] = useState('')
  const [race, setRace] = useState('')
  const [charClass, setCharClass] = useState('')
  const [level, setLevel] = useState('1')
  const [hpMax, setHpMax] = useState('')
  const [ac, setAc] = useState('10')
  const [speed, setSpeed] = useState('30')
  const [description, setDescription] = useState('')
  const [stats, setStats] = useState<StatsState>({
    str: '10', dex: '10', con: '10', int: '10', wis: '10', cha: '10',
  })

  function setStat(key: StatKey, value: string) {
    setStats((prev) => ({ ...prev, [key]: value }))
  }
  function parseStat(v: string) { const n = parseInt(v, 10); return isNaN(n) ? 10 : Math.max(1, Math.min(30, n)) }
  function parseLevel(v: string) { const n = parseInt(v, 10); return isNaN(n) ? 1 : Math.max(1, Math.min(100, n)) }
  function parseNum(v: string, fb: number) { const n = parseInt(v, 10); return isNaN(n) ? fb : Math.max(0, n) }

  async function handleSubmit() {
    if (!name.trim()) { Alert.alert('Validation', 'Character name is required.'); return }
    try {
      await createCharacter.mutateAsync({
        name: name.trim(), type,
        race: race.trim() || undefined,
        class: type === 'pc' ? charClass.trim() || undefined : undefined,
        level: type === 'pc' ? parseLevel(level) : 1,
        hp_max: parseNum(hpMax, 10), hp_current: parseNum(hpMax, 10),
        ac: parseNum(ac, 10), speed: parseNum(speed, 30),
        description: description.trim() || undefined,
        stats: {
          str: parseStat(stats.str), dex: parseStat(stats.dex),
          con: parseStat(stats.con), int: parseStat(stats.int),
          wis: parseStat(stats.wis), cha: parseStat(stats.cha),
        },
        is_alive: true,
      })
      router.back()
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  // Styled sub-components using theme
  const inputStyle = [styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.surface }]
  const labelStyle = [styles.fieldLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]
  const sectionStyle = [styles.section, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.cancelBtn}>
            <Text style={[styles.cancelText, { color: c.goldMid }]}>← Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.screenTitle, { color: c.gem, fontFamily: theme.fonts.heading.family }]}>
            New Character
          </Text>
        </View>

        {/* Type toggle */}
        <View style={[styles.typeToggle, { backgroundColor: c.panel, borderColor: c.border, borderRadius: b.lg }]}>
          {TYPE_TABS.map((tab) => {
            const active = type === tab.key
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.typeBtn, active && { backgroundColor: c.goldMid + '28', borderColor: c.goldMid, borderRadius: b.md }]}
                onPress={() => setType(tab.key)}
              >
                <Text style={[styles.typeBtnText, { color: active ? c.goldMid : c.textMuted, fontFamily: theme.fonts.btn.family }]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            )
          })}
        </View>

        {/* Basic Info */}
        <View style={sectionStyle}>
          <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.title.family }]}>Basic Info</Text>

          <Text style={labelStyle}>Name <Text style={{ color: c.danger }}>*</Text></Text>
          <TextInput style={inputStyle} value={name} onChangeText={setName}
            placeholder="Character name" placeholderTextColor={c.textFaint} maxLength={100} />

          <Text style={[labelStyle, styles.mt]}>Race</Text>
          <TextInput style={inputStyle} value={race} onChangeText={setRace}
            placeholder={type === 'pc' ? 'e.g. Half-Elf' : 'e.g. Goblin'} placeholderTextColor={c.textFaint} maxLength={60} />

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

          <View style={styles.triRow}>
            <View style={styles.triCol}>
              <Text style={labelStyle}>HP Max</Text>
              <TextInput style={inputStyle} value={hpMax} onChangeText={setHpMax}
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

          <Text style={[labelStyle, styles.mt]}>Description</Text>
          <TextInput
            style={[inputStyle, styles.textarea]}
            value={description} onChangeText={setDescription}
            placeholder="Appearance, personality, backstory..."
            placeholderTextColor={c.textFaint}
            multiline textAlignVertical="top" maxLength={1000}
          />
        </View>

        {/* Ability Scores */}
        <View style={sectionStyle}>
          <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.title.family }]}>Ability Scores</Text>
          <View style={styles.statsGrid}>
            {STAT_KEYS.map((key) => (
              <View key={key} style={styles.statCell}>
                <Text style={[styles.statLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                  {STAT_LABELS[key]}
                </Text>
                <TextInput
                  style={[styles.statInput, {
                    color: c.text, borderColor: c.border,
                    borderRadius: b.md, backgroundColor: c.surface,
                    fontFamily: theme.fonts.title.family,
                  }]}
                  value={stats[key]}
                  onChangeText={(v) => setStat(key, v)}
                  keyboardType="numeric"
                  maxLength={2}
                  textAlign="center"
                />
              </View>
            ))}
          </View>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[
            styles.submitBtn,
            {
              backgroundColor: createCharacter.isPending ? c.goldMid + '66' : c.goldMid,
              borderRadius: b.lg,
            },
          ]}
          onPress={handleSubmit}
          disabled={createCharacter.isPending}
          activeOpacity={0.85}
        >
          {createCharacter.isPending ? (
            <ActivityIndicator color={c.bg} />
          ) : (
            <Text style={[styles.submitText, { color: c.bg, fontFamily: theme.fonts.btn.family }]}>
              Create Character
            </Text>
          )}
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex:        { flex: 1 },
  scroll:      { paddingBottom: SPACING.xxxl },
  header:      { paddingHorizontal: SPACING.lg, paddingTop: SPACING.xl + 24, paddingBottom: SPACING.md },
  cancelBtn:   { marginBottom: SPACING.sm },
  cancelText:  { fontSize: 13 },
  screenTitle: { fontSize: 26, fontWeight: '800', letterSpacing: 1 },
  typeToggle:  { flexDirection: 'row', marginHorizontal: SPACING.lg, marginBottom: SPACING.md, borderWidth: 1, padding: 4, gap: 4 },
  typeBtn:     { flex: 1, paddingVertical: SPACING.sm + 2, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  typeBtnText: { fontSize: 13, fontWeight: '600' },
  section:     { marginHorizontal: SPACING.lg, marginBottom: SPACING.md, padding: SPACING.lg, borderWidth: 1, gap: SPACING.xs },
  sectionTitle:{ fontSize: 15, fontWeight: '700', marginBottom: SPACING.sm },
  fieldLabel:  { fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 },
  mt:          { marginTop: SPACING.sm },
  input:       { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: 11, fontSize: 14 },
  textarea:    { minHeight: 90, paddingTop: 10 },
  triRow:      { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  triCol:      { flex: 1 },
  statsGrid:   { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  statCell:    { width: '30%', alignItems: 'center', flexGrow: 1 },
  statLabel:   { fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 },
  statInput:   { borderWidth: 1, paddingVertical: 10, fontSize: 16, fontWeight: '700', width: '100%' },
  submitBtn:   { marginHorizontal: SPACING.lg, paddingVertical: SPACING.md + 2, alignItems: 'center' },
  submitText:  { fontSize: 15, fontWeight: '700', letterSpacing: 1 },
})
