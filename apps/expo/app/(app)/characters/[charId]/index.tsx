import { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  StyleSheet,
  Platform,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import {
  useCharacter,
  useCharacterItems,
  useUpdateCharacter,
  useCharacterSpells,
  useAddCharacterSpell,
  useToggleSpellPrepared,
  useDeleteCharacterSpell,
} from '@runechronicle/api'
import type { CharacterItem, CharacterSpell, SpellSlot, D6Stats } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'
import { DiceRollToast } from '@/components/DiceRollToast'
import type { RollToastData } from '@/components/DiceRollToast'

const isWeb = Platform.OS === 'web'

// ─── D&D 5e Helpers ───────────────────────────────────────────────────────────

function getMod(score: number): string {
  const m = Math.floor((score - 10) / 2)
  return m >= 0 ? `+${m}` : `${m}`
}

function getModNum(score: number): number {
  return Math.floor((score - 10) / 2)
}

function getProfBonus(level: number): number {
  return Math.ceil(level / 4) + 1
}

function toggle(arr: string[], value: string): string[] {
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value]
}

// ─── Skills ───────────────────────────────────────────────────────────────────

const SKILLS = [
  { name: 'Acrobatics',      ability: 'dex' },
  { name: 'Animal Handling', ability: 'wis' },
  { name: 'Arcana',          ability: 'int' },
  { name: 'Athletics',       ability: 'str' },
  { name: 'Deception',       ability: 'cha' },
  { name: 'History',         ability: 'int' },
  { name: 'Insight',         ability: 'wis' },
  { name: 'Intimidation',    ability: 'cha' },
  { name: 'Investigation',   ability: 'int' },
  { name: 'Medicine',        ability: 'wis' },
  { name: 'Nature',          ability: 'int' },
  { name: 'Perception',      ability: 'wis' },
  { name: 'Performance',     ability: 'cha' },
  { name: 'Persuasion',      ability: 'cha' },
  { name: 'Religion',        ability: 'int' },
  { name: 'Sleight of Hand', ability: 'dex' },
  { name: 'Stealth',         ability: 'dex' },
  { name: 'Survival',        ability: 'wis' },
] as const

// D&D 5e saving throw labels
const SAVING_THROWS: { ability: keyof D6Stats; label: string }[] = [
  { ability: 'str', label: 'Strength' },
  { ability: 'dex', label: 'Dexterity' },
  { ability: 'con', label: 'Constitution' },
  { ability: 'int', label: 'Intelligence' },
  { ability: 'wis', label: 'Wisdom' },
  { ability: 'cha', label: 'Charisma' },
]

// Standard D&D 5e actions (no system hooks needed — just reference)
const ACTIONS = [
  { label: 'Attack',    icon: '⚔',  desc: 'Make a weapon attack',      color: '#EF4444' },
  { label: 'Spell',     icon: '✨',  desc: 'Cast a spell',              color: '#A855F7' },
  { label: 'Dash',      icon: '💨',  desc: 'Double movement speed',     color: '#22C55E' },
  { label: 'Dodge',     icon: '🛡',  desc: 'Attacks vs you at disadv.', color: '#3B82F6' },
  { label: 'Help',      icon: '🤝',  desc: 'Ally gains advantage',      color: '#F59E0B' },
  { label: 'Disengage', icon: '🏃',  desc: 'Move without opp. attacks', color: '#14B8A6' },
]

const ABILITY_COLORS: Record<keyof D6Stats, string> = {
  str: '#EF4444',
  dex: '#22C55E',
  con: '#F97316',
  int: '#3B82F6',
  wis: '#14B8A6',
  cha: '#A855F7',
}

const ABILITY_LABELS: { key: keyof D6Stats; label: string; abbr: string }[] = [
  { key: 'str', label: 'Strength',     abbr: 'STR' },
  { key: 'dex', label: 'Dexterity',    abbr: 'DEX' },
  { key: 'con', label: 'Constitution', abbr: 'CON' },
  { key: 'int', label: 'Intelligence', abbr: 'INT' },
  { key: 'wis', label: 'Wisdom',       abbr: 'WIS' },
  { key: 'cha', label: 'Charisma',     abbr: 'CHA' },
]

const SPELL_SCHOOLS = ['Abjuration','Conjuration','Divination','Enchantment','Evocation','Illusion','Necromancy','Transmutation']

// ─── Tab type ─────────────────────────────────────────────────────────────────

type Tab = 'stats' | 'saves' | 'skills' | 'equipment' | 'notes' | 'spells'

// ─── HP bar color ─────────────────────────────────────────────────────────────

function getHpBarColor(pct: number): string {
  if (pct > 0.5) return '#22C55E'
  if (pct > 0.25) return '#F59E0B'
  return '#EF4444'
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function CharacterSheetScreen() {
  const { charId } = useLocalSearchParams<{ charId: string }>()
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { data: character, isLoading } = useCharacter(charId)
  const { data: items } = useCharacterItems(charId)
  const updateCharacter = useUpdateCharacter()

  const [localHp, setLocalHp] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('stats')
  const [rollToast, setRollToast] = useState<RollToastData | null>(null)
  const [rollMode, setRollMode] = useState<'normal' | 'advantage' | 'disadvantage'>('normal')
  const [rollLog, setRollLog] = useState<RollToastData[]>([])
  const [customFormula, setCustomFormula] = useState('')

  function parseDiceFormula(raw: string): { count: number; sides: number; modifier: number } | null {
    const s = raw.trim().toLowerCase().replace(/\s/g, '')
    const m = s.match(/^(\d*)d(\d+)([+-]\d+)?$/)
    if (!m) return null
    return { count: m[1] ? parseInt(m[1]) : 1, sides: parseInt(m[2]), modifier: m[3] ? parseInt(m[3]) : 0 }
  }

  function doRoll(label: string, modifier: number) {
    const modStr = modifier > 0 ? `+${modifier}` : modifier < 0 ? `${modifier}` : ''
    const formula = `d20${modStr}`
    const die1 = Math.floor(Math.random() * 20) + 1

    let result: RollToastData
    if (rollMode === 'normal') {
      result = {
        label, formula, dice: [{ sides: 20, value: die1 }],
        modifier, total: die1 + modifier,
        isCrit: die1 === 20, isFumble: die1 === 1,
      }
    } else {
      const die2 = Math.floor(Math.random() * 20) + 1
      const kept    = rollMode === 'advantage' ? Math.max(die1, die2) : Math.min(die1, die2)
      const dropped = rollMode === 'advantage' ? Math.min(die1, die2) : Math.max(die1, die2)
      result = {
        label, formula, dice: [{ sides: 20, value: die1 }, { sides: 20, value: die2 }],
        modifier, total: kept + modifier,
        advantage: { kept, dropped, mode: rollMode },
        isCrit: kept === 20, isFumble: kept === 1,
      }
    }
    setRollToast(result)
    setRollLog(prev => [result, ...prev].slice(0, 6))
  }

  function doRollFormula(label: string, formula: string) {
    const parsed = parseDiceFormula(formula)
    if (!parsed) return
    const { count, sides, modifier } = parsed
    const dice = Array.from({ length: Math.min(count, 20) }, () => ({
      sides, value: Math.floor(Math.random() * sides) + 1,
    }))
    const total = dice.reduce((s, d) => s + d.value, 0) + modifier
    const isSingleD20 = dice.length === 1 && sides === 20
    const result: RollToastData = {
      label, formula, dice, modifier, total,
      isCrit:   isSingleD20 && dice[0].value === 20,
      isFumble: isSingleD20 && dice[0].value === 1,
    }
    setRollToast(result)
    setRollLog(prev => [result, ...prev].slice(0, 6))
  }

  function handleHpChange(newHp: number) {
    setLocalHp(newHp)
    updateCharacter.mutate({ id: charId, input: { hp_current: newHp } })
  }

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.goldMid} size="large" />
      </View>
    )
  }

  if (!character) {
    return (
      <View style={[styles.center, { backgroundColor: c.bg }]}>
        <Text style={[styles.notFound, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
          Character not found.
        </Text>
      </View>
    )
  }

  const displayHp = localHp ?? character.hp_current
  const safeMax = character.hp_max > 0 ? character.hp_max : 1
  const hpPct = Math.max(0, Math.min(1, displayHp / safeMax))
  const hpBarColor = getHpBarColor(hpPct)

  const subtitle = [character.race, character.class].filter(Boolean).join(' · ')
  const levelSubtitle = character.type === 'pc' && character.level > 0
    ? `Level ${character.level}${subtitle ? ` ${subtitle}` : ''}`
    : subtitle

  const initials = character.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const initiative = getModNum(character.stats.dex)
  const initiativeStr = initiative >= 0 ? `+${initiative}` : `${initiative}`
  const profBonus = getProfBonus(character.level)

  const proficiencies: string[] = character.skill_proficiencies ?? []
  const expertises: string[] = character.expertise ?? []
  const saveProficiencies: string[] = character.save_proficiencies ?? []

  const TABS: { key: Tab; label: string }[] = [
    { key: 'stats',     label: 'STATS' },
    { key: 'saves',     label: 'SAVES' },
    { key: 'skills',    label: 'SKILLS' },
    { key: 'spells',    label: 'SPELLS' },
    { key: 'equipment', label: 'ITEMS' },
    { key: 'notes',     label: 'NOTES' },
  ]

  return (
    <View style={[styles.flex, { backgroundColor: c.bg }]}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={{ paddingBottom: SPACING.xxxl }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero Header ──────────────────────────────────────── */}
        <LinearGradient
          colors={[c.panel as string, c.bg as string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.heroGradient}
        >
          {/* Nav row */}
          <View style={styles.navRow}>
            <TouchableOpacity onPress={() => router.back()} style={styles.navBtn}>
              <Ionicons name="arrow-back" size={18} color={c.goldMid} />
              <Text style={[styles.navBtnText, { color: c.goldMid, fontFamily: theme.fonts.btn.family }]}>
                Back
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push(`/(app)/characters/${charId}/edit` as never)}
              style={[styles.editBtn, { borderColor: c.border, borderRadius: b.full, backgroundColor: c.surface }]}
            >
              <Ionicons name="pencil" size={14} color={c.goldMid} />
              <Text style={[styles.editBtnText, { color: c.goldMid, fontFamily: theme.fonts.btn.family }]}>
                Edit
              </Text>
            </TouchableOpacity>
          </View>

          {/* Identity row */}
          <View style={styles.identityRow}>
            {/* Initials circle */}
            <View
              style={[
                styles.initialsCircle,
                {
                  backgroundColor: c.surface,
                  borderColor: c.accent,
                  borderRadius: b.full,
                  shadowColor: c.accent,
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.6,
                  shadowRadius: 12,
                  elevation: 8,
                },
              ]}
            >
              <Text style={[styles.initialsText, { color: c.accent, fontFamily: theme.fonts.heading.family }]}>
                {initials}
              </Text>
            </View>

            {/* Name + subtitle */}
            <View style={styles.nameBlock}>
              <View style={styles.nameRow}>
                <Text
                  style={[styles.characterName, { color: c.gem, fontFamily: theme.fonts.display.family }]}
                  numberOfLines={2}
                >
                  {character.name}
                </Text>
                {!character.is_alive && (
                  <Ionicons name="skull" size={18} color={c.textMuted} style={{ marginLeft: SPACING.xs }} />
                )}
              </View>
              {levelSubtitle ? (
                <Text style={[styles.subtitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  {levelSubtitle}
                </Text>
              ) : null}
            </View>
          </View>

          {/* Status badges */}
          <View style={styles.badgesRow}>
            <TypeBadge type={character.type} borderRadius={b.full} />
            {!character.is_alive && (
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: `${c.danger}22`,
                    borderColor: `${c.danger}66`,
                    borderRadius: b.full,
                  },
                ]}
              >
                <Text style={[styles.badgeText, { color: c.danger, fontFamily: theme.fonts.caption.family }]}>
                  DECEASED
                </Text>
              </View>
            )}
          </View>
        </LinearGradient>

        {/* ── Combat Stats Band ────────────────────────────────── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.combatBand}
        >
          {/* HP chip — special wider chip with bar */}
          <View
            style={[
              styles.hpChip,
              {
                backgroundColor: c.surface,
                borderColor: c.border,
                borderRadius: b.lg,
              },
            ]}
          >
            <Text style={[styles.chipLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              HIT POINTS
            </Text>
            <View style={styles.hpControls}>
              <TouchableOpacity
                onPress={() => handleHpChange(Math.max(0, displayHp - 1))}
                style={[styles.hpBtn, { borderColor: c.border, backgroundColor: c.panel, borderRadius: b.sm }]}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Text style={[styles.hpBtnText, { color: c.textMuted }]}>−</Text>
              </TouchableOpacity>
              <Text style={[styles.hpValue, { color: hpBarColor, fontFamily: theme.fonts.heading.family }]}>
                {displayHp}
                <Text style={[styles.hpMax, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  {'/' + character.hp_max}
                </Text>
              </Text>
              <TouchableOpacity
                onPress={() => handleHpChange(Math.min(character.hp_max, displayHp + 1))}
                style={[styles.hpBtn, { borderColor: c.border, backgroundColor: c.panel, borderRadius: b.sm }]}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Text style={[styles.hpBtnText, { color: c.textMuted }]}>+</Text>
              </TouchableOpacity>
            </View>
            {/* HP bar */}
            <View style={[styles.hpBarTrack, { backgroundColor: `${c.border}55`, borderRadius: b.full }]}>
              <View
                style={[
                  styles.hpBarFill,
                  { width: `${hpPct * 100}%`, backgroundColor: hpBarColor, borderRadius: b.full },
                ]}
              />
            </View>
          </View>

          {/* AC */}
          <StatChip label="AC" value={String(character.ac)} surface={c.surface} border={c.border} text={c.text} muted={c.textMuted} radius={b.lg} fontFamily={theme.fonts.heading.family} captionFamily={theme.fonts.caption.family} />

          {/* Speed */}
          <StatChip label="SPEED" value={`${character.speed} ft`} surface={c.surface} border={c.border} text={c.text} muted={c.textMuted} radius={b.lg} fontFamily={theme.fonts.heading.family} captionFamily={theme.fonts.caption.family} />

          {/* Initiative */}
          <StatChip label="INITIATIVE" value={initiativeStr} surface={c.surface} border={c.border} text={c.text} muted={c.textMuted} radius={b.lg} fontFamily={theme.fonts.heading.family} captionFamily={theme.fonts.caption.family} />

          {/* Proficiency */}
          {character.type === 'pc' && character.level > 0 && (
            <StatChip label="PROF BONUS" value={`+${profBonus}`} surface={c.surface} border={c.border} text={c.text} muted={c.textMuted} radius={b.lg} fontFamily={theme.fonts.heading.family} captionFamily={theme.fonts.caption.family} />
          )}
        </ScrollView>

        {/* ── Dice Control Bar ─────────────────────────────────── */}
        <View style={[styles.diceControlBar, { backgroundColor: c.panel, borderTopColor: c.border, borderBottomColor: c.border }]}>
          {/* Advantage / disadvantage pills */}
          <View style={styles.rollModePills}>
            {(['normal', 'advantage', 'disadvantage'] as const).map((mode) => {
              const modeColor = mode === 'advantage' ? '#22C55E' : mode === 'disadvantage' ? '#EF4444' : c.textMuted
              const active = rollMode === mode
              return (
                <TouchableOpacity
                  key={mode}
                  style={[
                    styles.rollModePill,
                    { borderRadius: b.sm },
                    active && { backgroundColor: modeColor + '20', borderColor: modeColor },
                  ]}
                  onPress={() => setRollMode(mode)}
                >
                  <Text style={[styles.rollModePillText, { color: active ? modeColor : c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                    {mode === 'normal' ? 'NORM' : mode === 'advantage' ? '▲ADV' : '▼DIS'}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>

          <View style={[styles.diceBarDivider, { backgroundColor: c.border }]} />

          {/* Free-form dice formula input */}
          <TextInput
            style={[styles.diceBarInput, { color: c.text, fontFamily: theme.fonts.body.family }]}
            placeholder="2d6+3, d8…"
            placeholderTextColor={c.textFaint}
            value={customFormula}
            onChangeText={setCustomFormula}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={() => { if (customFormula.trim()) doRollFormula('Custom', customFormula) }}
          />
          <TouchableOpacity
            style={[
              styles.diceBarRollBtn,
              {
                borderRadius: b.sm,
                borderColor: customFormula.trim() ? c.goldMid : c.border,
                backgroundColor: customFormula.trim() ? c.goldMid + '15' : 'transparent',
              },
            ]}
            onPress={() => { if (customFormula.trim()) doRollFormula('Custom', customFormula) }}
            disabled={!customFormula.trim()}
          >
            <Text style={[styles.diceBarRollBtnText, { color: customFormula.trim() ? c.goldMid : c.textFaint }]}>
              🎲
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── Tab Bar ──────────────────────────────────────────── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.tabBar, { backgroundColor: c.panel, borderColor: c.border }]}
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.key
            return (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.tabBtn,
                  active && [
                    styles.tabBtnActive,
                    { backgroundColor: `${c.goldMid}20`, borderColor: c.goldMid, borderRadius: b.sm },
                  ],
                ]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Text
                  style={[
                    styles.tabText,
                    {
                      color: active ? c.goldMid : c.textMuted,
                      fontFamily: theme.fonts.btn.family,
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            )
          })}
        </ScrollView>

        {/* ── Tab Content ──────────────────────────────────────── */}
        <View style={[styles.tabContent, isWeb && styles.tabContentWeb]}>

          {/* ── WEB: always show all panels in 3-column grid ── */}
          {isWeb ? (
            <>
              {/* Column 1: Ability Scores + Roll Log + Spells */}
              <View style={styles.webCol}>
                <AbilityGrid stats={character.stats} c={c} b={b} theme={theme} doRoll={doRoll} />
                <RollLogPanel rollLog={rollLog} c={c} b={b} theme={theme} />
                <View style={{ height: SPACING.md }} />
                <SpellsPanel
                  charId={charId}
                  character={character}
                  updateCharacter={updateCharacter}
                  c={c} b={b} theme={theme}
                />
              </View>

              {/* Column 2: Saving Throws + Actions */}
              <View style={styles.webCol}>
                <SavesPanel
                  stats={character.stats}
                  profBonus={profBonus}
                  saveProficiencies={saveProficiencies}
                  charId={charId}
                  updateCharacter={updateCharacter}
                  doRoll={doRoll}
                  c={c} b={b} theme={theme}
                />
                <View style={{ height: SPACING.md }} />
                <ActionsPanel c={c} b={b} theme={theme} />
              </View>

              {/* Column 3: Skills */}
              <View style={styles.webCol}>
                <SkillsPanel
                  stats={character.stats}
                  profBonus={profBonus}
                  proficiencies={proficiencies}
                  expertises={expertises}
                  charId={charId}
                  updateCharacter={updateCharacter}
                  doRoll={doRoll}
                  c={c} b={b} theme={theme}
                />
              </View>
            </>
          ) : (
            <>
          {/* STATS TAB */}
          {activeTab === 'stats' && (
            <>
              <AbilityGrid stats={character.stats} c={c} b={b} theme={theme} doRoll={doRoll} />
              <RollLogPanel rollLog={rollLog} c={c} b={b} theme={theme} />
            </>
          )}

          {/* SAVES TAB */}
          {activeTab === 'saves' && (
            <SavesPanel
              stats={character.stats}
              profBonus={profBonus}
              saveProficiencies={saveProficiencies}
              charId={charId}
              updateCharacter={updateCharacter}
              doRoll={doRoll}
              c={c} b={b} theme={theme}
            />
          )}

          {/* SKILLS TAB */}
          {activeTab === 'skills' && (
            <SkillsPanel
              stats={character.stats}
              profBonus={profBonus}
              proficiencies={proficiencies}
              expertises={expertises}
              charId={charId}
              updateCharacter={updateCharacter}
              doRoll={doRoll}
              c={c} b={b} theme={theme}
            />
          )}

          {/* SPELLS TAB */}
          {activeTab === 'spells' && (
            <SpellsPanel
              charId={charId}
              character={character}
              updateCharacter={updateCharacter}
              c={c} b={b} theme={theme}
            />
          )}

          {/* EQUIPMENT TAB */}
          {activeTab === 'equipment' && (
            <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
              <View style={styles.equipHeader}>
                <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                  EQUIPMENT {items && items.length > 0 ? `(${items.length})` : ''}
                </Text>
                <TouchableOpacity onPress={() => router.push(`/(app)/characters/${charId}/items` as never)}>
                  <Text style={[styles.manageLink, { color: c.goldMid, fontFamily: theme.fonts.btn.family }]}>
                    Manage →
                  </Text>
                </TouchableOpacity>
              </View>

              {!items || items.length === 0 ? (
                <Text style={[styles.emptyText, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>
                  No items in inventory.
                </Text>
              ) : (
                <View style={{ gap: SPACING.xs }}>
                  {items.map((item: CharacterItem) => (
                    <View
                      key={item.id}
                      style={[
                        styles.itemRow,
                        { borderBottomColor: `${c.border}66` },
                      ]}
                    >
                      <View style={styles.itemLeft}>
                        {item.is_equipped && (
                          <Ionicons name="shield-checkmark" size={13} color={c.goldMid} style={{ marginRight: SPACING.xs }} />
                        )}
                        <Text
                          style={[styles.itemName, { color: c.text, fontFamily: theme.fonts.body.family }]}
                          numberOfLines={1}
                        >
                          {item.name}
                        </Text>
                        {item.is_equipped && (
                          <View
                            style={[
                              styles.equippedBadge,
                              { backgroundColor: `${c.goldMid}22`, borderColor: `${c.goldMid}55`, borderRadius: b.sm },
                            ]}
                          >
                            <Text style={[styles.equippedText, { color: c.goldMid, fontFamily: theme.fonts.caption.family }]}>
                              EQUIPPED
                            </Text>
                          </View>
                        )}
                      </View>
                      <Text style={[styles.itemQty, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                        ×{item.quantity}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* NOTES TAB */}
          {activeTab === 'notes' && (
            <View style={{ gap: SPACING.md }}>
              {character.description ? (
                <NoteCard
                  title="DESCRIPTION"
                  text={character.description}
                  surface={c.surface}
                  border={c.border}
                  radius={b.lg}
                  titleColor={c.textMuted}
                  textColor={c.text}
                  captionFamily={theme.fonts.caption.family}
                  bodyFamily={theme.fonts.body.family}
                />
              ) : null}

              {character.background ? (
                <NoteCard
                  title="BACKGROUND"
                  text={character.background}
                  surface={c.surface}
                  border={c.border}
                  radius={b.lg}
                  titleColor={c.textMuted}
                  textColor={c.text}
                  captionFamily={theme.fonts.caption.family}
                  bodyFamily={theme.fonts.body.family}
                />
              ) : null}

              {character.notes ? (
                <NoteCard
                  title="NOTES"
                  text={character.notes}
                  surface={c.surface}
                  border={c.border}
                  radius={b.lg}
                  titleColor={c.textMuted}
                  textColor={c.text}
                  captionFamily={theme.fonts.caption.family}
                  bodyFamily={theme.fonts.body.family}
                />
              ) : null}

              {!character.description && !character.background && !character.notes && (
                <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
                  <Text style={[styles.emptyText, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>
                    No notes yet. Tap Edit to add some.
                  </Text>
                </View>
              )}
            </View>
          )}
            </> /* end mobile tabs */
          )}

        </View>
      </ScrollView>

      {/* ── Dice Roll Toast (floats above everything) ──────── */}
      <View style={styles.toastLayer} pointerEvents="none">
        <DiceRollToast roll={rollToast} />
      </View>
    </View>
  )
}

// ─── RollLogPanel ─────────────────────────────────────────────────────────────

type RollLogPanelProps = { rollLog: RollToastData[]; c: any; b: any; theme: any }

function RollLogPanel({ rollLog, c, b, theme }: RollLogPanelProps) {
  if (rollLog.length === 0) return null
  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg, marginTop: SPACING.md }]}>
      <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
        RECENT ROLLS
      </Text>
      {rollLog.map((r, i) => {
        const accent = r.isCrit ? '#22C55E' : r.isFumble ? '#EF4444' : c.goldMid
        return (
          <View key={i} style={[styles.logRow, { borderBottomColor: c.border + '44' }]}>
            <Text style={[styles.logLabel, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
              {r.label}
            </Text>
            <Text style={[styles.logFormula, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
              {r.formula}
            </Text>
            {r.advantage && (
              <Text style={[styles.logAdvTag, { color: r.advantage.mode === 'advantage' ? '#22C55E' : '#EF4444' }]}>
                {r.advantage.mode === 'advantage' ? '▲' : '▼'}
              </Text>
            )}
            <Text style={[styles.logTotal, { color: accent, fontFamily: theme.fonts.heading.family }]}>
              {r.total}
            </Text>
          </View>
        )
      })}
    </View>
  )
}

// ─── AbilityGrid ─────────────────────────────────────────────────────────────
// Replaces StatBlock — tappable 2×3 grid of ability score cells.

type AbilityGridProps = { stats: D6Stats; c: any; b: any; theme: any; doRoll: (label: string, mod: number) => void }

function AbilityGrid({ stats, c, b, theme, doRoll }: AbilityGridProps) {
  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
      <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
        ABILITY SCORES
      </Text>
      <View style={styles.abilityGrid}>
        {ABILITY_LABELS.map(({ key, label, abbr }) => {
          const score = stats[key]
          const modNum = getModNum(score)
          const modStr = getMod(score)
          const color = ABILITY_COLORS[key]
          return (
            <TouchableOpacity
              key={key}
              style={[
                styles.abilityCell,
                {
                  backgroundColor: `${color}12`,
                  borderColor: `${color}40`,
                  borderRadius: b.md,
                },
              ]}
              onPress={() => doRoll(`${abbr} Check`, modNum)}
              activeOpacity={0.7}
            >
              <Text style={[styles.abilityCellAbbr, { color, fontFamily: theme.fonts.caption.family }]}>
                {abbr}
              </Text>
              <Text style={[styles.abilityCellScore, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
                {score}
              </Text>
              <Text style={[styles.abilityCellMod, { color, fontFamily: theme.fonts.heading.family }]}>
                {modStr}
              </Text>
              <Text style={[styles.abilityCellLabel, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]} numberOfLines={1}>
                {label}
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}

// ─── Panel sub-components ─────────────────────────────────────────────────────

type SavesPanelProps = {
  stats: D6Stats
  profBonus: number
  saveProficiencies: string[]
  charId: string
  updateCharacter: any
  doRoll: (label: string, mod: number) => void
  c: any
  b: any
  theme: any
}

function SavesPanel({ stats, profBonus, saveProficiencies, charId, updateCharacter, doRoll, c, b, theme }: SavesPanelProps) {
  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
      <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
        SAVING THROWS
      </Text>
      <View style={styles.savesGrid}>
        {SAVING_THROWS.map(({ ability, label }) => {
          const abilityMod = getModNum(stats[ability])
          const isProficient = saveProficiencies.includes(ability)
          const computedMod = abilityMod + (isProficient ? profBonus : 0)
          const modStr = computedMod >= 0 ? `+${computedMod}` : `${computedMod}`
          const color = ABILITY_COLORS[ability]
          return (
            <TouchableOpacity
              key={ability}
              style={[styles.saveRow, { borderBottomColor: c.border + '44' }]}
              onPress={() => doRoll(`${label} Save`, computedMod)}
              activeOpacity={0.7}
            >
              <TouchableOpacity
                style={styles.profToggle}
                onPress={() =>
                  updateCharacter.mutate({
                    id: charId,
                    input: { save_proficiencies: toggle(saveProficiencies, ability) },
                  })
                }
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Text style={[styles.profToggleText, { color: isProficient ? color : c.textFaint }]}>
                  {isProficient ? '●' : '○'}
                </Text>
              </TouchableOpacity>
              <View style={[styles.saveDot, { backgroundColor: color }]} />
              <Text style={[styles.saveLabel, { color: c.text, fontFamily: theme.fonts.body.family }]}>
                {label}
              </Text>
              <Text style={[styles.saveAbbrShort, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                {ability.toUpperCase()}
              </Text>
              <Text style={[styles.saveMod, { color: computedMod >= 0 ? c.success : c.danger, fontFamily: theme.fonts.heading.family }]}>
                {modStr}
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}

function ActionsPanel({ c, b, theme }: { c: any; b: any; theme: any }) {
  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
      <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
        ACTIONS
      </Text>
      <View style={styles.actionsGrid}>
        {ACTIONS.map((action) => (
          <View
            key={action.label}
            style={[styles.actionCard, { backgroundColor: action.color + '12', borderColor: action.color + '35', borderRadius: b.md }]}
          >
            <Text style={styles.actionIcon}>{action.icon}</Text>
            <Text style={[styles.actionLabel, { color: action.color, fontFamily: theme.fonts.body.family }]}>
              {action.label}
            </Text>
            <Text style={[styles.actionDesc, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]} numberOfLines={2}>
              {action.desc}
            </Text>
          </View>
        ))}
      </View>
    </View>
  )
}

type SkillsPanelProps = {
  stats: D6Stats
  profBonus: number
  proficiencies: string[]
  expertises: string[]
  charId: string
  updateCharacter: any
  doRoll: (label: string, mod: number) => void
  c: any
  b: any
  theme: any
}

function SkillsPanel({ stats, profBonus, proficiencies, expertises, charId, updateCharacter, doRoll, c, b, theme }: SkillsPanelProps) {
  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
      <View style={styles.skillsHeader}>
        <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
          SKILLS
        </Text>
        <Text style={[styles.skillsNote, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
          ● prof  ★ expertise
        </Text>
      </View>
      <View style={styles.skillsGrid}>
        {SKILLS.map((skill) => {
          const ability = skill.ability as keyof D6Stats
          const abilityMod = getModNum(stats[ability])
          const isProficient = proficiencies.includes(skill.name)
          const isExpert = expertises.includes(skill.name)
          const computedMod = abilityMod + (isProficient ? profBonus : 0) + (isExpert ? profBonus : 0)
          const modStr = computedMod >= 0 ? `+${computedMod}` : `${computedMod}`
          const color = ABILITY_COLORS[ability]
          return (
            <TouchableOpacity
              key={skill.name}
              style={styles.skillRow}
              onPress={() => doRoll(skill.name, computedMod)}
              activeOpacity={0.7}
            >
              {/* Proficiency toggle */}
              <TouchableOpacity
                style={styles.profToggle}
                onPress={() =>
                  updateCharacter.mutate({
                    id: charId,
                    input: { skill_proficiencies: toggle(proficiencies, skill.name) },
                  })
                }
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Text style={[styles.profToggleText, { color: isProficient ? color : c.textFaint }]}>
                  {isProficient ? '●' : '○'}
                </Text>
              </TouchableOpacity>
              {/* Expertise toggle */}
              <TouchableOpacity
                style={styles.profToggle}
                onPress={() => {
                  if (!isProficient) return
                  updateCharacter.mutate({
                    id: charId,
                    input: { expertise: toggle(expertises, skill.name) },
                  })
                }}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Text style={[styles.profToggleText, { color: isExpert ? '#F59E0B' : isProficient ? c.textFaint : c.border }]}>
                  {isExpert ? '★' : '☆'}
                </Text>
              </TouchableOpacity>
              <View style={[styles.abilityDot, { backgroundColor: color }]} />
              <Text style={[styles.skillName, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                {skill.name}
              </Text>
              <Text style={[styles.abilityAbbr, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                {ability.toUpperCase()}
              </Text>
              <Text style={[styles.skillMod, { color: computedMod >= 0 ? c.success : c.danger, fontFamily: theme.fonts.heading.family }]}>
                {modStr}
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}

// ─── SpellsPanel ──────────────────────────────────────────────────────────────

type SpellsPanelProps = {
  charId: string
  character: any
  updateCharacter: any
  c: any
  b: any
  theme: any
}

function SpellsPanel({ charId, character, updateCharacter, c, b, theme }: SpellsPanelProps) {
  const { data: spells = [] } = useCharacterSpells(charId)
  const addSpell = useAddCharacterSpell()
  const togglePrepared = useToggleSpellPrepared()
  const deleteSpell = useDeleteCharacterSpell()

  const [showAddForm, setShowAddForm] = useState(false)
  const [newSpellName, setNewSpellName] = useState('')
  const [newSpellLevel, setNewSpellLevel] = useState(0)
  const [newSpellSchool, setNewSpellSchool] = useState('')

  const spellSlots: SpellSlot[] = character.spell_slots ?? []

  function handleTogglePip(slot: SpellSlot, pipIndex: number) {
    // pipIndex is 0-based. If pip < used, it's currently "used".
    // Tapping a used pip marks it unused (reduce used), tapping unused marks it used (increase used).
    const isUsed = pipIndex < slot.used
    const newUsed = isUsed ? pipIndex : pipIndex + 1
    const updatedSlots = spellSlots.map((s) =>
      s.level === slot.level ? { ...s, used: Math.max(0, Math.min(s.max, newUsed)) } : s
    )
    updateCharacter.mutate({ id: charId, input: { spell_slots: updatedSlots } })
  }

  function handleAddSpell() {
    if (!newSpellName.trim()) return
    addSpell.mutate({
      character_id: charId,
      name: newSpellName.trim(),
      level: newSpellLevel,
      school: newSpellSchool.trim() || undefined,
      is_prepared: newSpellLevel === 0, // cantrips always prepared
    })
    setNewSpellName('')
    setNewSpellLevel(0)
    setNewSpellSchool('')
    setShowAddForm(false)
  }

  function handleDeleteSpell(spell: CharacterSpell) {
    Alert.alert(
      'Delete Spell',
      `Remove "${spell.name}" from spell list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteSpell.mutate({ id: spell.id, characterId: charId }),
        },
      ]
    )
  }

  // Group spells by level
  const grouped: Record<number, CharacterSpell[]> = {}
  for (const spell of spells as CharacterSpell[]) {
    if (!grouped[spell.level]) grouped[spell.level] = []
    grouped[spell.level].push(spell)
  }
  const levels = Object.keys(grouped).map(Number).sort((a, b) => a - b)

  return (
    <View style={{ gap: SPACING.md }}>
      {/* ── Spell Slots ───────────────────────────── */}
      <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
        <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
          SPELL SLOTS
        </Text>
        {spellSlots.length === 0 ? (
          <Text style={[styles.emptyText, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>
            No spell slots configured. Add them via Edit.
          </Text>
        ) : (
          <View style={styles.slotLevels}>
            {spellSlots.map((slot) => (
              <View key={slot.level} style={styles.slotGroup}>
                <Text style={[styles.slotLevelLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                  {slot.level}
                </Text>
                <View style={styles.slotPips}>
                  {Array.from({ length: slot.max }).map((_, i) => {
                    const used = i < slot.used
                    return (
                      <TouchableOpacity
                        key={i}
                        onPress={() => handleTogglePip(slot, i)}
                        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                      >
                        <View
                          style={[
                            styles.slotPip,
                            {
                              backgroundColor: used ? c.goldMid : 'transparent',
                              borderColor: used ? c.goldMid : c.border,
                              borderRadius: b.full,
                            },
                          ]}
                        />
                      </TouchableOpacity>
                    )
                  })}
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* ── Spell List ────────────────────────────── */}
      <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
        <View style={styles.spellsHeader}>
          <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
            SPELLS {spells.length > 0 ? `(${spells.length})` : ''}
          </Text>
          <TouchableOpacity onPress={() => setShowAddForm((v) => !v)}>
            <Text style={[styles.manageLink, { color: c.goldMid, fontFamily: theme.fonts.btn.family }]}>
              {showAddForm ? 'Cancel' : '+ Add Spell'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Add Spell Form */}
        {showAddForm && (
          <View style={[styles.addSpellForm, { backgroundColor: c.panel, borderColor: c.border, borderRadius: b.md }]}>
            <TextInput
              style={[styles.spellInput, { color: c.text, borderColor: c.border, borderRadius: b.sm, fontFamily: theme.fonts.body.family, backgroundColor: c.surface }]}
              placeholder="Spell name"
              placeholderTextColor={c.textFaint}
              value={newSpellName}
              onChangeText={setNewSpellName}
            />
            <View style={styles.spellFormRow}>
              <View style={styles.spellFormHalf}>
                <Text style={[styles.spellFormLabel, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                  LEVEL
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.levelPicker}>
                  {Array.from({ length: 10 }, (_, i) => i).map((lvl) => (
                    <TouchableOpacity
                      key={lvl}
                      style={[
                        styles.levelBtn,
                        {
                          backgroundColor: newSpellLevel === lvl ? `${c.goldMid}30` : c.surface,
                          borderColor: newSpellLevel === lvl ? c.goldMid : c.border,
                          borderRadius: b.sm,
                        },
                      ]}
                      onPress={() => setNewSpellLevel(lvl)}
                    >
                      <Text style={[styles.levelBtnText, { color: newSpellLevel === lvl ? c.goldMid : c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                        {lvl === 0 ? 'C' : lvl}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
            <TextInput
              style={[styles.spellInput, { color: c.text, borderColor: c.border, borderRadius: b.sm, fontFamily: theme.fonts.body.family, backgroundColor: c.surface }]}
              placeholder="School (optional)"
              placeholderTextColor={c.textFaint}
              value={newSpellSchool}
              onChangeText={setNewSpellSchool}
            />
            <TouchableOpacity
              style={[styles.addSpellBtn, { backgroundColor: `${c.goldMid}20`, borderColor: c.goldMid, borderRadius: b.sm }]}
              onPress={handleAddSpell}
            >
              <Text style={[styles.addSpellBtnText, { color: c.goldMid, fontFamily: theme.fonts.btn.family }]}>
                Add Spell
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {spells.length === 0 && !showAddForm ? (
          <Text style={[styles.emptyText, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>
            No spells yet. Tap + Add Spell to begin.
          </Text>
        ) : (
          <View style={{ gap: SPACING.md }}>
            {levels.map((lvl) => (
              <View key={lvl}>
                <Text style={[styles.spellLevelHeading, { color: c.textMuted, borderBottomColor: c.border, fontFamily: theme.fonts.caption.family }]}>
                  {lvl === 0 ? 'CANTRIPS' : `LEVEL ${lvl}`}
                </Text>
                {grouped[lvl].map((spell) => (
                  <View
                    key={spell.id}
                    style={[styles.spellRow, { borderBottomColor: `${c.border}55` }]}
                  >
                    {/* Prepared toggle (cantrips are always prepared) */}
                    <TouchableOpacity
                      style={styles.spellPrepToggle}
                      disabled={spell.level === 0}
                      onPress={() =>
                        togglePrepared.mutate({ id: spell.id, characterId: charId, current: spell.is_prepared })
                      }
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    >
                      <Text style={[styles.prepIcon, { color: spell.is_prepared ? '#22C55E' : c.textFaint }]}>
                        {spell.is_prepared ? '◆' : '◇'}
                      </Text>
                    </TouchableOpacity>
                    <View style={styles.spellInfo}>
                      <Text style={[styles.spellName, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                        {spell.name}
                      </Text>
                      {spell.school ? (
                        <Text style={[styles.spellSchool, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                          {spell.school}
                        </Text>
                      ) : null}
                    </View>
                    <TouchableOpacity
                      onPress={() => handleDeleteSpell(spell)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons name="trash-outline" size={14} color={c.danger} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TypeBadge({ type, borderRadius }: { type: 'pc' | 'npc'; borderRadius: number }) {
  const color = type === 'pc' ? '#3B82F6' : '#F97316'
  const label = type === 'pc' ? 'PLAYER CHARACTER' : 'NPC'
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: `${color}22`,
          borderColor: `${color}66`,
          borderRadius,
        },
      ]}
    >
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  )
}

function StatChip({
  label,
  value,
  surface,
  border,
  text,
  muted,
  radius,
  fontFamily,
  captionFamily,
}: {
  label: string
  value: string
  surface: string
  border: string
  text: string
  muted: string
  radius: number
  fontFamily: string
  captionFamily: string
}) {
  return (
    <View style={[styles.statChip, { backgroundColor: surface, borderColor: border, borderRadius: radius }]}>
      <Text style={[styles.chipLabel, { color: muted, fontFamily: captionFamily }]}>{label}</Text>
      <Text style={[styles.chipValue, { color: text, fontFamily }]}>{value}</Text>
    </View>
  )
}

function NoteCard({
  title,
  text,
  surface,
  border,
  radius,
  titleColor,
  textColor,
  captionFamily,
  bodyFamily,
}: {
  title: string
  text: string
  surface: string
  border: string
  radius: number
  titleColor: string
  textColor: string
  captionFamily: string
  bodyFamily: string
}) {
  return (
    <View style={[styles.card, { backgroundColor: surface, borderColor: border, borderRadius: radius }]}>
      <Text style={[styles.cardTitle, { color: titleColor, fontFamily: captionFamily }]}>{title}</Text>
      <Text style={[styles.noteText, { color: textColor, fontFamily: bodyFamily }]}>{text}</Text>
    </View>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  flex:           { flex: 1 },
  center:         { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFound:       { fontSize: 14 },

  // Toast layer — covers the whole screen, pointer events blocked so it doesn't steal taps
  toastLayer:     { position: 'absolute', left: 0, right: 0, bottom: 0, top: 0, pointerEvents: 'none' } as any,

  // Hero
  heroGradient:   { paddingTop: 56, paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl },
  navRow:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.xl },
  navBtn:         { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  navBtnText:     { fontSize: 13, letterSpacing: 0.5 },
  editBtn:        { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: 6 },
  editBtnText:    { fontSize: 12, letterSpacing: 0.5 },

  identityRow:    { flexDirection: 'row', alignItems: 'center', gap: SPACING.lg, marginBottom: SPACING.md },
  initialsCircle: { width: 80, height: 80, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  initialsText:   { fontSize: 26, fontWeight: '700' },
  nameBlock:      { flex: 1 },
  nameRow:        { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  characterName:  { fontSize: 24, fontWeight: '900', letterSpacing: 1, flex: 1 },
  subtitle:       { fontSize: 13, marginTop: 3 },

  badgesRow:      { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  badge:          { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: 4 },
  badgeText:      { fontSize: 10, fontWeight: '700', letterSpacing: 1.5 },

  // Combat band
  combatBand:     { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.sm },
  hpChip:         { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, minWidth: 160, gap: SPACING.xs },
  chipLabel:      { fontSize: 9, letterSpacing: 1.5, textTransform: 'uppercase' },
  hpControls:     { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  hpBtn:          { width: 26, height: 26, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  hpBtnText:      { fontSize: 16, fontWeight: '700', lineHeight: 20 },
  hpValue:        { fontSize: 22, fontWeight: '700', flex: 1, textAlign: 'center' },
  hpMax:          { fontSize: 13, fontWeight: '400' },
  hpBarTrack:     { height: 5, width: '100%', overflow: 'hidden' },
  hpBarFill:      { height: '100%' },

  statChip:       { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, minWidth: 80, alignItems: 'center', gap: 3 },
  chipValue:      { fontSize: 20, fontWeight: '700', letterSpacing: 0.5 },

  // Tabs
  tabBar:         { flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, gap: SPACING.xs },
  tabBtn:         { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.sm, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  tabBtnActive:   { borderWidth: 1 },
  tabText:        { fontSize: 10, letterSpacing: 1 },

  // Tab content
  tabContent:     { padding: SPACING.lg },
  tabContentWeb:  { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  webCol:         { flex: 1, minWidth: 240 },
  card:           { borderWidth: 1, padding: SPACING.md },
  cardTitle:      { fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', marginBottom: SPACING.sm },

  // Ability grid
  abilityGrid:    { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  abilityCell:    { width: '30%', flexGrow: 1, borderWidth: 1, padding: SPACING.sm, alignItems: 'center', gap: 2 },
  abilityCellAbbr:  { fontSize: 9, letterSpacing: 2, fontWeight: '700' },
  abilityCellScore: { fontSize: 26, fontWeight: '900', lineHeight: 30 },
  abilityCellMod:   { fontSize: 15, fontWeight: '700' },
  abilityCellLabel: { fontSize: 8, letterSpacing: 0.5, textAlign: 'center' },

  // Saving throws
  savesGrid:      { gap: 0 },
  saveRow:        { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, gap: SPACING.xs },
  saveDot:        { width: 8, height: 8, borderRadius: 4 },
  saveLabel:      { flex: 1, fontSize: 13 },
  saveAbbrShort:  { fontSize: 9, letterSpacing: 1.5, width: 28 },
  saveMod:        { fontSize: 15, fontWeight: '700', width: 34, textAlign: 'right' },

  // Proficiency toggle
  profToggle:     { width: 18, alignItems: 'center' },
  profToggleText: { fontSize: 14, lineHeight: 18 },

  // Actions
  actionsGrid:    { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginTop: SPACING.xs },
  actionCard:     { width: '30%', flexGrow: 1, borderWidth: 1, padding: SPACING.sm, gap: 3, alignItems: 'flex-start' },
  actionIcon:     { fontSize: 18 },
  actionLabel:    { fontSize: 12, fontWeight: '700' },
  actionDesc:     { fontSize: 10, lineHeight: 14 },

  // Skills
  skillsHeader:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.sm },
  skillsNote:     { fontSize: 9, letterSpacing: 0.5 },
  skillsGrid:     { gap: 1 },
  skillRow:       { flexDirection: 'row', alignItems: 'center', paddingVertical: 7, gap: SPACING.xs },
  abilityDot:     { width: 8, height: 8, borderRadius: 4 },
  skillName:      { flex: 1, fontSize: 13 },
  abilityAbbr:    { fontSize: 9, letterSpacing: 1.5, width: 28 },
  skillMod:       { fontSize: 13, fontWeight: '700', width: 34, textAlign: 'right' },

  // Spells
  slotLevels:       { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginTop: SPACING.xs },
  slotGroup:        { alignItems: 'center', gap: 4 },
  slotLevelLabel:   { fontSize: 9, letterSpacing: 1.5, textTransform: 'uppercase' },
  slotPips:         { flexDirection: 'row', gap: 4 },
  slotPip:          { width: 12, height: 12, borderWidth: 1.5 },

  spellsHeader:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.sm },
  spellLevelHeading:{ fontSize: 9, letterSpacing: 2, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: SPACING.xs },
  spellRow:         { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, gap: SPACING.sm },
  spellPrepToggle:  { width: 20, alignItems: 'center' },
  prepIcon:         { fontSize: 14 },
  spellInfo:        { flex: 1, gap: 1 },
  spellName:        { fontSize: 13 },
  spellSchool:      { fontSize: 9, letterSpacing: 1 },

  addSpellForm:     { borderWidth: 1, padding: SPACING.md, marginBottom: SPACING.md, gap: SPACING.sm },
  spellInput:       { borderWidth: 1, paddingHorizontal: SPACING.sm, paddingVertical: 8, fontSize: 14 },
  spellFormRow:     { gap: SPACING.sm },
  spellFormHalf:    { flex: 1, gap: 4 },
  spellFormLabel:   { fontSize: 9, letterSpacing: 1.5 },
  levelPicker:      { flexDirection: 'row', gap: SPACING.xs },
  levelBtn:         { width: 28, height: 28, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  levelBtnText:     { fontSize: 11, fontWeight: '700' },
  addSpellBtn:      { borderWidth: 1, paddingVertical: SPACING.sm, alignItems: 'center' },
  addSpellBtnText:  { fontSize: 12, letterSpacing: 1, fontWeight: '700' },

  // Equipment
  equipHeader:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.sm },
  manageLink:     { fontSize: 12, letterSpacing: 0.5 },
  itemRow:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  itemLeft:       { flexDirection: 'row', alignItems: 'center', flex: 1 },
  itemName:       { flex: 1, fontSize: 14 },
  equippedBadge:  { borderWidth: 1, paddingHorizontal: 5, paddingVertical: 2, marginLeft: SPACING.xs },
  equippedText:   { fontSize: 8, letterSpacing: 1 },
  itemQty:        { fontSize: 11, marginLeft: SPACING.sm },
  emptyText:      { fontSize: 13, textAlign: 'center', paddingVertical: SPACING.lg },

  // Notes
  noteText:       { fontSize: 14, lineHeight: 22 },

  // Dice control bar
  diceControlBar:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, gap: SPACING.sm },
  rollModePills:      { flexDirection: 'row', gap: 4 },
  rollModePill:       { paddingHorizontal: SPACING.sm, paddingVertical: 5, borderWidth: 1, borderColor: 'transparent' },
  rollModePillText:   { fontSize: 9, letterSpacing: 0.5, fontWeight: '700' },
  diceBarDivider:     { width: 1, height: 18 },
  diceBarInput:       { flex: 1, fontSize: 13, paddingVertical: 4, paddingHorizontal: SPACING.xs },
  diceBarRollBtn:     { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: 5 },
  diceBarRollBtnText: { fontSize: 14 },

  // Roll log
  logRow:    { flexDirection: 'row', alignItems: 'center', paddingVertical: 7, borderBottomWidth: StyleSheet.hairlineWidth, gap: SPACING.xs },
  logLabel:  { flex: 1, fontSize: 13 },
  logFormula:{ fontSize: 9, letterSpacing: 1 },
  logAdvTag: { fontSize: 10, fontWeight: '700' },
  logTotal:  { fontSize: 18, fontWeight: '800', width: 36, textAlign: 'right' },
})
