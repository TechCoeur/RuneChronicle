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
  Image,
  Platform,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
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
import { getDefaultActions } from '@/constants/dnd5e'
import { DiceRollToast } from '@/components/DiceRollToast'
import type { RollToastData } from '@/components/DiceRollToast'
import { rollDice, formatRollEntry, d20Formula } from '@/utils/diceRoller'

const isWeb = Platform.OS === 'web'

// ─── D&D 5e helpers ───────────────────────────────────────────────────────────

function getMod(score: number): string {
  const m = Math.floor((score - 10) / 2)
  return m >= 0 ? `+${m}` : `${m}`
}
function getModNum(score: number): number { return Math.floor((score - 10) / 2) }
function getProfBonus(level: number): number { return Math.ceil(level / 4) + 1 }
function toggle(arr: string[], value: string): string[] {
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value]
}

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

const SAVING_THROWS: { ability: keyof D6Stats; label: string }[] = [
  { ability: 'str', label: 'STR' },
  { ability: 'dex', label: 'DEX' },
  { ability: 'con', label: 'CON' },
  { ability: 'int', label: 'INT' },
  { ability: 'wis', label: 'WIS' },
  { ability: 'cha', label: 'CHA' },
]

const CORE_ACTIONS = [
  { label: 'Attack',    desc: 'Make a weapon attack' },
  { label: 'Dash',      desc: 'Double movement speed' },
  { label: 'Dodge',     desc: 'Attacks at disadvantage' },
  { label: 'Disengage', desc: 'No opportunity attacks' },
  { label: 'Help',      desc: 'Grant ally advantage' },
  { label: 'Hide',      desc: 'Make Stealth check' },
]

const ABILITY_COLORS: Record<keyof D6Stats, string> = {
  str: '#EF4444', dex: '#22C55E', con: '#F97316',
  int: '#3B82F6', wis: '#14B8A6', cha: '#A855F7',
}

const ABILITY_LABELS: { key: keyof D6Stats; abbr: string; label: string }[] = [
  { key: 'str', abbr: 'STR', label: 'Strength' },
  { key: 'dex', abbr: 'DEX', label: 'Dexterity' },
  { key: 'con', abbr: 'CON', label: 'Constitution' },
  { key: 'int', abbr: 'INT', label: 'Intelligence' },
  { key: 'wis', abbr: 'WIS', label: 'Wisdom' },
  { key: 'cha', abbr: 'CHA', label: 'Charisma' },
]

const QUICK_DICE = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'] as const

type Tab = 'stats' | 'inventory' | 'features' | 'spells' | 'notes'

const TABS: { key: Tab; label: string }[] = [
  { key: 'stats',     label: 'Stats' },
  { key: 'inventory', label: 'Inventory' },
  { key: 'features',  label: 'Features' },
  { key: 'spells',    label: 'Spells' },
  { key: 'notes',     label: 'Notes' },
]

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function CharacterSheetScreen() {
  const { charId } = useLocalSearchParams<{ charId: string }>()
  const insets = useSafeAreaInsets()
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const { data: character, isLoading } = useCharacter(charId)
  const { data: items } = useCharacterItems(charId)
  const updateCharacter = useUpdateCharacter()

  const [localHp, setLocalHp] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('stats')
  const [rollToast, setRollToast] = useState<RollToastData | null>(null)
  const [rollLog, setRollLog] = useState<string[]>([])

  function doRoll(label: string, modifier: number) {
    const result = rollDice(d20Formula(modifier), label)
    if (!result) return
    setRollToast({ label, rolls: result.rolls, die: result.rolls[0], modifier: result.modifier, total: result.total, isCrit: result.isCrit, isFumble: result.isFumble, formula: d20Formula(modifier) })
    setRollLog((prev) => [formatRollEntry(result), ...prev].slice(0, 20))
  }

  function doFormulaRoll(formula: string, label?: string) {
    const result = rollDice(formula, label ?? formula)
    if (!result) return
    setRollToast({ label: result.label, rolls: result.rolls, die: result.rolls[0], modifier: result.modifier, rawSum: result.rawSum, total: result.total, isCrit: result.isCrit, isFumble: result.isFumble, formula })
    setRollLog((prev) => [formatRollEntry(result), ...prev].slice(0, 20))
  }

  function handleHpChange(newHp: number) {
    setLocalHp(newHp)
    updateCharacter.mutate({ id: charId, input: { hp_current: newHp } })
  }

  if (isLoading) {
    return <View style={[styles.center, { backgroundColor: c.bg }]}><ActivityIndicator color={c.primary} size="large" /></View>
  }
  if (!character) {
    return (
      <View style={[styles.center, { backgroundColor: c.bg }]}>
        <Text style={[{ color: c.textMuted, fontFamily: theme.fonts.body.family, fontSize: 14 }]}>Character not found.</Text>
      </View>
    )
  }

  const displayHp = localHp ?? character.hp_current
  const safeMax = character.hp_max > 0 ? character.hp_max : 1
  const hpPct = Math.max(0, Math.min(1, displayHp / safeMax))
  const hpBarColor = hpPct > 0.5 ? '#22C55E' : hpPct > 0.25 ? '#F59E0B' : '#EF4444'

  const classRace = [character.race, character.class].filter(Boolean).join(' • ')
  const initials = character.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  const initiative = getModNum(character.stats.dex)
  const initiativeStr = initiative >= 0 ? `+${initiative}` : `${initiative}`
  const profBonus = getProfBonus(character.level)
  const proficiencies: string[] = character.skill_proficiencies ?? []
  const expertises: string[] = character.expertise ?? []
  const saveProficiencies: string[] = character.save_proficiencies ?? []
  const classRaceActions = getDefaultActions(character.class ?? undefined, character.race ?? undefined, character.level)
  const actionsToShow = [
    ...CORE_ACTIONS,
    ...classRaceActions.map((action) => ({ label: action.name, desc: action.desc })),
  ]

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      {/* ── Screen header ── */}
      <View style={[styles.screenHeader, { paddingTop: insets.top + SPACING.sm, backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="arrow-back" size={22} color={c.text} />
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: c.text, fontFamily: theme.fonts.caption.family }]}>
          CHARACTER SHEET
        </Text>
        <TouchableOpacity onPress={() => router.push(`/(app)/characters/${charId}/edit` as never)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="settings-outline" size={22} color={c.textMuted} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.fill} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>

        {/* ── Hero card ── */}
        <View style={[styles.heroCard, { backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
          {/* Avatar */}
          {character.image_url ? (
            <Image source={{ uri: character.image_url }} style={[styles.avatar, { borderColor: c.primary }]} />
          ) : (
            <View style={[styles.avatarPlaceholder, { backgroundColor: c.primary + '22', borderColor: c.primary }]}>
              <Text style={[styles.avatarInitials, { color: c.primary, fontFamily: theme.fonts.heading.family }]}>{initials}</Text>
            </View>
          )}

          {/* Info */}
          <View style={styles.heroInfo}>
            <Text style={[styles.heroName, { color: c.text, fontFamily: theme.fonts.title.family }]} numberOfLines={1}>
              {character.name}
            </Text>
            {classRace ? (
              <Text style={[styles.heroSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                {classRace}
              </Text>
            ) : null}
            <View style={styles.heroRow}>
              <View style={[styles.levelBadge, { backgroundColor: c.border + '66' }]}>
                <Text style={[styles.levelText, { color: c.text, fontFamily: theme.fonts.caption.family }]}>
                  Level {character.level}
                </Text>
              </View>
            </View>
            {/* HP bar */}
            <View style={styles.hpRow}>
              <Text style={[styles.hpText, { color: hpBarColor, fontFamily: theme.fonts.heading.family }]}>
                {displayHp}<Text style={[styles.hpMax, { color: c.textMuted }]}> / {character.hp_max}</Text>
              </Text>
            </View>
            <View style={[styles.hpBarTrack, { backgroundColor: c.border + '55' }]}>
              <View style={[styles.hpBarFill, { width: `${hpPct * 100}%` as any, backgroundColor: hpBarColor }]} />
            </View>
          </View>
        </View>

        {/* ── Tabs ── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.tabScrollWrap, { backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
          {TABS.map((tab) => {
            const active = activeTab === tab.key
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tabBtn, active && { borderBottomColor: c.primary, borderBottomWidth: 2 }]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Text style={[styles.tabText, { color: active ? c.primary : c.textMuted, fontFamily: theme.fonts.body.family, fontWeight: active ? '700' : '400' }]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            )
          })}
        </ScrollView>

        {/* ── Tab content ── */}
        <View style={[styles.tabContent, isWeb && styles.tabContentWeb]}>

          {/* ── STATS TAB ── */}
          {activeTab === 'stats' && (
            <View style={{ gap: SPACING.md }}>
              {/* Top 3 stat cards */}
              <View style={styles.statCardRow}>
                {/* HP card */}
                <TouchableOpacity
                  style={[styles.statCard, { backgroundColor: c.surface, borderColor: c.border }]}
                  onPress={() => {
                    Alert.prompt
                      ? Alert.prompt('Set HP', `Current: ${displayHp} / ${character.hp_max}`, (val) => {
                          const n = parseInt(val, 10)
                          if (!isNaN(n)) handleHpChange(Math.max(0, Math.min(character.hp_max, n)))
                        })
                      : null
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.statCardLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>HP</Text>
                  <Text style={[styles.statCardValue, { color: hpBarColor, fontFamily: theme.fonts.heading.family }]}>{displayHp}</Text>
                  <Text style={[styles.statCardSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>/ {character.hp_max}</Text>
                  <View style={[styles.miniHpTrack, { backgroundColor: c.border + '55' }]}>
                    <View style={[styles.miniHpFill, { width: `${hpPct * 100}%` as any, backgroundColor: hpBarColor }]} />
                  </View>
                </TouchableOpacity>

                {/* AC card */}
                <View style={[styles.statCard, { backgroundColor: c.surface, borderColor: c.border }]}>
                  <Text style={[styles.statCardLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>AC</Text>
                  <Ionicons name="shield" size={20} color={c.primary} style={{ marginVertical: 2 }} />
                  <Text style={[styles.statCardValue, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{character.ac}</Text>
                </View>

                {/* Initiative card */}
                <View style={[styles.statCard, { backgroundColor: c.surface, borderColor: c.border }]}>
                  <Text style={[styles.statCardLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Initiative</Text>
                  <Text style={[styles.statCardValue, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{initiativeStr}</Text>
                </View>
              </View>

              {/* Ability scores */}
              <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
                <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>ABILITY SCORES</Text>
                <View style={styles.abilityGrid}>
                  {ABILITY_LABELS.map(({ key, abbr, label }) => {
                    const score = character.stats[key]
                    const color = ABILITY_COLORS[key]
                    return (
                      <TouchableOpacity
                        key={key}
                        style={[styles.abilityCell, { backgroundColor: color + '12', borderColor: color + '40' }]}
                        onPress={() => doRoll(`${abbr} Check`, getModNum(score))}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.abilityCellAbbr, { color, fontFamily: theme.fonts.caption.family }]}>{abbr}</Text>
                        <Text style={[styles.abilityCellScore, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{score}</Text>
                        <Text style={[styles.abilityCellMod, { color, fontFamily: theme.fonts.heading.family }]}>{getMod(score)}</Text>
                      </TouchableOpacity>
                    )
                  })}
                </View>
              </View>

              {/* Prof bonus + Speed */}
              <View style={styles.statRow2}>
                <View style={[styles.statRow2Card, { backgroundColor: c.surface, borderColor: c.border }]}>
                  <Text style={[styles.statCardLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Proficiency Bonus</Text>
                  <Text style={[styles.statBigValue, { color: c.text, fontFamily: theme.fonts.heading.family }]}>+{profBonus}</Text>
                </View>
                <View style={[styles.statRow2Card, { backgroundColor: c.surface, borderColor: c.border }]}>
                  <Text style={[styles.statCardLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Speed</Text>
                  <Text style={[styles.statBigValue, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{character.speed} ft.</Text>
                </View>
              </View>

              {/* Saving Throws */}
              <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
                <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Saving Throws</Text>
                <View style={styles.savesGrid2Col}>
                  {SAVING_THROWS.map(({ ability, label }) => {
                    const abilityMod = getModNum(character.stats[ability])
                    const isProficient = saveProficiencies.includes(ability)
                    const computedMod = abilityMod + (isProficient ? profBonus : 0)
                    const modStr = computedMod >= 0 ? `+${computedMod}` : `${computedMod}`
                    const color = ABILITY_COLORS[ability]
                    return (
                      <TouchableOpacity
                        key={ability}
                        style={styles.saveRow2}
                        onPress={() => doRoll(`${label} Save`, computedMod)}
                        activeOpacity={0.7}
                      >
                        <TouchableOpacity
                          onPress={() => updateCharacter.mutate({ id: charId, input: { save_proficiencies: toggle(saveProficiencies, ability) } })}
                          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                        >
                          <Text style={[styles.profDot, { color: isProficient ? color : c.textFaint + '88' }]}>
                            {isProficient ? '●' : '○'}
                          </Text>
                        </TouchableOpacity>
                        <Text style={[styles.saveLabel2, { color: c.text, fontFamily: theme.fonts.body.family }]}>
                          + {label}
                        </Text>
                        <Text style={[styles.saveMod2, { color: computedMod >= 0 ? '#22C55E' : '#EF4444', fontFamily: theme.fonts.heading.family }]}>
                          {modStr}
                        </Text>
                      </TouchableOpacity>
                    )
                  })}
                </View>
              </View>
            </View>
          )}

          {/* ── INVENTORY TAB ── */}
          {activeTab === 'inventory' && (
            <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
              <View style={styles.cardHeaderRow}>
                <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                  EQUIPMENT {items && items.length > 0 ? `(${items.length})` : ''}
                </Text>
                <TouchableOpacity onPress={() => router.push(`/(app)/characters/${charId}/items` as never)}>
                  <Text style={[styles.manageLink, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>Manage →</Text>
                </TouchableOpacity>
              </View>
              {!items || items.length === 0 ? (
                <Text style={[styles.emptyText, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>No items in inventory.</Text>
              ) : (
                <View style={{ gap: 0 }}>
                  {items.map((item: CharacterItem) => (
                    <View key={item.id} style={[styles.itemRow, { borderBottomColor: c.border + '55' }]}>
                      {item.is_equipped && <Ionicons name="shield-checkmark" size={13} color={c.primary} style={{ marginRight: SPACING.xs }} />}
                      <Text style={[styles.itemName, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>{item.name}</Text>
                      <Text style={[styles.itemQty, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>×{item.quantity}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* ── FEATURES TAB ── */}
          {activeTab === 'features' && (
            <View style={{ gap: SPACING.md }}>
              {/* Standard actions */}
              <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
                <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>ACTIONS</Text>
                <View style={styles.actionPills}>
                  {actionsToShow.map((a) => (
                    <View key={a.label} style={[styles.actionPill, { borderColor: c.border }]}>
                      <Text style={[styles.actionPillText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{a.label}</Text>
                    </View>
                  ))}
                </View>
              </View>
              {/* Skills */}
              <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
                <View style={styles.cardHeaderRow}>
                  <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>SKILLS</Text>
                  <Text style={[styles.skillNote, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>● prof  ★ expert</Text>
                </View>
                <View style={{ gap: 1 }}>
                  {SKILLS.map((skill) => {
                    const ability = skill.ability as keyof D6Stats
                    const abilityMod = getModNum(character.stats[ability])
                    const isProficient = proficiencies.includes(skill.name)
                    const isExpert = expertises.includes(skill.name)
                    const computedMod = abilityMod + (isProficient ? profBonus : 0) + (isExpert ? profBonus : 0)
                    const modStr = computedMod >= 0 ? `+${computedMod}` : `${computedMod}`
                    const color = ABILITY_COLORS[ability]
                    return (
                      <TouchableOpacity key={skill.name} style={styles.skillRow} onPress={() => doRoll(skill.name, computedMod)} activeOpacity={0.7}>
                        <TouchableOpacity onPress={() => updateCharacter.mutate({ id: charId, input: { skill_proficiencies: toggle(proficiencies, skill.name) } })} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                          <Text style={[styles.profDot, { color: isProficient ? color : c.textFaint + '88' }]}>{isProficient ? '●' : '○'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => { if (!isProficient) return; updateCharacter.mutate({ id: charId, input: { expertise: toggle(expertises, skill.name) } }) }} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                          <Text style={[styles.profDot, { color: isExpert ? '#F59E0B' : c.textFaint + '44' }]}>{isExpert ? '★' : '☆'}</Text>
                        </TouchableOpacity>
                        <View style={[styles.abilityDot, { backgroundColor: color }]} />
                        <Text style={[styles.skillName, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>{skill.name}</Text>
                        <Text style={[styles.abilityAbbr, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>{ability.toUpperCase()}</Text>
                        <Text style={[styles.skillMod, { color: computedMod >= 0 ? '#22C55E' : '#EF4444', fontFamily: theme.fonts.heading.family }]}>{modStr}</Text>
                      </TouchableOpacity>
                    )
                  })}
                </View>
              </View>
              {/* Quick dice */}
              <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
                <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>QUICK ROLL</Text>
                <View style={styles.diceGrid}>
                  {QUICK_DICE.map((die) => (
                    <TouchableOpacity key={die} style={[styles.quickDieBtn, { backgroundColor: c.bg, borderColor: c.border }]} onPress={() => doFormulaRoll(die)} activeOpacity={0.7}>
                      <Text style={[styles.quickDieText, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{die}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {rollLog.length > 0 && (
                  <>
                    <Text style={[styles.logTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>ROLL HISTORY</Text>
                    <View style={styles.logList}>
                      {rollLog.slice(0, 6).map((entry, i) => {
                        const isCrit = entry.includes('CRIT')
                        const isFumble = entry.includes('FUMBLE')
                        return (
                          <View key={i} style={[styles.logRow, { backgroundColor: c.bg }]}>
                            <Text style={[styles.logText, { color: isCrit ? '#22C55E' : isFumble ? '#EF4444' : c.text, fontFamily: theme.fonts.caption.family }]} numberOfLines={1}>{entry}</Text>
                          </View>
                        )
                      })}
                    </View>
                  </>
                )}
              </View>
            </View>
          )}

          {/* ── SPELLS TAB ── */}
          {activeTab === 'spells' && (
            <SpellsPanel charId={charId} character={character} updateCharacter={updateCharacter} c={c} b={b} theme={theme} />
          )}

          {/* ── NOTES TAB ── */}
          {activeTab === 'notes' && (
            <View style={{ gap: SPACING.md }}>
              {character.description && <NoteCard title="DESCRIPTION" text={character.description} c={c} b={b} theme={theme} />}
              {character.background && <NoteCard title="BACKGROUND" text={character.background} c={c} b={b} theme={theme} />}
              {character.notes && <NoteCard title="NOTES" text={character.notes} c={c} b={b} theme={theme} />}
              {!character.description && !character.background && !character.notes && (
                <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
                  <Text style={[styles.emptyText, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>No notes yet. Tap the settings icon to edit.</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* ── Dice Roll Toast ── */}
      <View style={styles.toastLayer} pointerEvents="none">
        <DiceRollToast roll={rollToast} />
      </View>
    </View>
  )
}

// ─── SpellsPanel ─────────────────────────────────────────────────────────────

function SpellsPanel({ charId, character, updateCharacter, c, b, theme }: { charId: string; character: any; updateCharacter: any; c: any; b: any; theme: any }) {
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
    const isUsed = pipIndex < slot.used
    const newUsed = isUsed ? pipIndex : pipIndex + 1
    const updatedSlots = spellSlots.map((s) => s.level === slot.level ? { ...s, used: Math.max(0, Math.min(s.max, newUsed)) } : s)
    updateCharacter.mutate({ id: charId, input: { spell_slots: updatedSlots } })
  }

  function handleAddSpell() {
    if (!newSpellName.trim()) return
    addSpell.mutate({ character_id: charId, name: newSpellName.trim(), level: newSpellLevel, school: newSpellSchool.trim() || undefined, is_prepared: newSpellLevel === 0 })
    setNewSpellName(''); setNewSpellLevel(0); setNewSpellSchool(''); setShowAddForm(false)
  }

  function handleDeleteSpell(spell: CharacterSpell) {
    Alert.alert('Delete Spell', `Remove "${spell.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteSpell.mutate({ id: spell.id, characterId: charId }) },
    ])
  }

  const grouped: Record<number, CharacterSpell[]> = {}
  for (const spell of spells as CharacterSpell[]) {
    if (!grouped[spell.level]) grouped[spell.level] = []
    grouped[spell.level].push(spell)
  }
  const levels = Object.keys(grouped).map(Number).sort((a, b) => a - b)

  return (
    <View style={{ gap: SPACING.md }}>
      {/* Spell slots */}
      {spellSlots.length > 0 && (
        <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
          <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>SPELL SLOTS</Text>
          <View style={styles.slotLevels}>
            {spellSlots.map((slot) => (
              <View key={slot.level} style={styles.slotGroup}>
                <Text style={[styles.slotLevelLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>{slot.level}</Text>
                <View style={styles.slotPips}>
                  {Array.from({ length: slot.max }).map((_, i) => (
                    <TouchableOpacity key={i} onPress={() => handleTogglePip(slot, i)} hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}>
                      <View style={[styles.slotPip, { backgroundColor: i < slot.used ? c.primary : 'transparent', borderColor: i < slot.used ? c.primary : c.border }]} />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
      {/* Spell list */}
      <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
        <View style={styles.cardHeaderRow}>
          <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>SPELLS {spells.length > 0 ? `(${spells.length})` : ''}</Text>
          <TouchableOpacity onPress={() => setShowAddForm((v) => !v)}>
            <Text style={[styles.manageLink, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>{showAddForm ? 'Cancel' : '+ Add'}</Text>
          </TouchableOpacity>
        </View>
        {showAddForm && (
          <View style={[styles.addSpellForm, { backgroundColor: c.bg, borderColor: c.border }]}>
            <TextInput style={[styles.spellInput, { color: c.text, borderColor: c.border, backgroundColor: c.surface, fontFamily: theme.fonts.body.family }]} placeholder="Spell name" placeholderTextColor={c.textFaint} value={newSpellName} onChangeText={setNewSpellName} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.levelPicker}>
              {Array.from({ length: 10 }, (_, i) => i).map((lvl) => (
                <TouchableOpacity key={lvl} style={[styles.levelBtn, { backgroundColor: newSpellLevel === lvl ? c.primary + '30' : c.surface, borderColor: newSpellLevel === lvl ? c.primary : c.border }]} onPress={() => setNewSpellLevel(lvl)}>
                  <Text style={[styles.levelBtnText, { color: newSpellLevel === lvl ? c.primary : c.textMuted, fontFamily: theme.fonts.caption.family }]}>{lvl === 0 ? 'C' : lvl}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TextInput style={[styles.spellInput, { color: c.text, borderColor: c.border, backgroundColor: c.surface, fontFamily: theme.fonts.body.family }]} placeholder="School (optional)" placeholderTextColor={c.textFaint} value={newSpellSchool} onChangeText={setNewSpellSchool} />
            <TouchableOpacity style={[styles.addSpellBtn, { backgroundColor: c.primary + '20', borderColor: c.primary }]} onPress={handleAddSpell}>
              <Text style={[styles.addSpellBtnText, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>Add Spell</Text>
            </TouchableOpacity>
          </View>
        )}
        {spells.length === 0 && !showAddForm ? (
          <Text style={[styles.emptyText, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>No spells yet. Tap + Add to begin.</Text>
        ) : (
          <View style={{ gap: SPACING.md }}>
            {levels.map((lvl) => (
              <View key={lvl}>
                <Text style={[styles.spellLevelHeading, { color: c.textMuted, borderBottomColor: c.border, fontFamily: theme.fonts.caption.family }]}>{lvl === 0 ? 'CANTRIPS' : `LEVEL ${lvl}`}</Text>
                {grouped[lvl].map((spell) => (
                  <View key={spell.id} style={[styles.spellRow, { borderBottomColor: c.border + '55' }]}>
                    <TouchableOpacity style={styles.spellPrepToggle} disabled={spell.level === 0} onPress={() => togglePrepared.mutate({ id: spell.id, characterId: charId, current: spell.is_prepared })} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                      <Text style={[styles.prepIcon, { color: spell.is_prepared ? '#22C55E' : c.textFaint }]}>{spell.is_prepared ? '◆' : '◇'}</Text>
                    </TouchableOpacity>
                    <View style={styles.spellInfo}>
                      <Text style={[styles.spellName, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>{spell.name}</Text>
                      {spell.school ? <Text style={[styles.spellSchool, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>{spell.school}</Text> : null}
                    </View>
                    <TouchableOpacity onPress={() => handleDeleteSpell(spell)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                      <Ionicons name="trash-outline" size={14} color="#EF4444" />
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

// ─── NoteCard ────────────────────────────────────────────────────────────────

function NoteCard({ title, text, c, b, theme }: { title: string; text: string; c: any; b: any; theme: any }) {
  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>{title}</Text>
      <Text style={[styles.noteText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{text}</Text>
    </View>
  )
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  fill:         { flex: 1 },
  center:       { flex: 1, alignItems: 'center', justifyContent: 'center' },
  toastLayer:   { position: 'absolute', left: 0, right: 0, bottom: 0, top: 0, pointerEvents: 'none' } as any,

  // Screen header
  screenHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, borderBottomWidth: 1 },
  screenTitle:  { fontSize: 11, fontWeight: '700', letterSpacing: 2.5, textTransform: 'uppercase' },

  // Hero card
  heroCard:     { flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, gap: SPACING.md, borderBottomWidth: 1 },
  avatar:       { width: 72, height: 72, borderRadius: 36, borderWidth: 2, flexShrink: 0 },
  avatarPlaceholder: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarInitials:{ fontSize: 24, fontWeight: '700' },
  heroInfo:     { flex: 1, gap: 3 },
  heroName:     { fontSize: 20, fontWeight: '800' },
  heroSub:      { fontSize: 13, marginBottom: 2 },
  heroRow:      { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  levelBadge:   { borderRadius: 20, paddingHorizontal: SPACING.sm, paddingVertical: 3 },
  levelText:    { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  hpRow:        { flexDirection: 'row', alignItems: 'baseline', gap: 2, marginTop: 4 },
  hpText:       { fontSize: 16, fontWeight: '700' },
  hpMax:        { fontSize: 12, fontWeight: '400' },
  hpBarTrack:   { height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 4 },
  hpBarFill:    { height: '100%', borderRadius: 2 },

  // Tab bar
  tabScrollWrap:{ borderBottomWidth: 1 },
  tabBtn:       { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabText:      { fontSize: 14 },

  // Tab content
  tabContent:   { padding: SPACING.lg, gap: SPACING.md },
  tabContentWeb:{ flexDirection: 'row', alignItems: 'flex-start' },

  // Stat cards row
  statCardRow:  { flexDirection: 'row', gap: SPACING.sm },
  statCard:     { flex: 1, borderWidth: 1, padding: SPACING.sm, alignItems: 'center', gap: 2, borderRadius: 12, minHeight: 80 },
  statCardLabel:{ fontSize: 10, letterSpacing: 1, textTransform: 'uppercase' },
  statCardValue:{ fontSize: 24, fontWeight: '800' },
  statCardSub:  { fontSize: 11 },
  miniHpTrack:  { height: 3, width: '100%', borderRadius: 2, overflow: 'hidden', marginTop: 2 },
  miniHpFill:   { height: '100%', borderRadius: 2 },

  // Stat row 2 (prof + speed)
  statRow2:     { flexDirection: 'row', gap: SPACING.sm },
  statRow2Card: { flex: 1, borderWidth: 1, padding: SPACING.md, borderRadius: 12, gap: 4 },
  statBigValue: { fontSize: 22, fontWeight: '800' },

  // Cards
  card:         { borderWidth: 1, padding: SPACING.md, borderRadius: 12 },
  cardTitle:    { fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', marginBottom: SPACING.sm },
  cardHeaderRow:{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.sm },
  manageLink:   { fontSize: 13, fontWeight: '600' },
  emptyText:    { fontSize: 13, textAlign: 'center', paddingVertical: SPACING.lg },

  // Ability grid
  abilityGrid:  { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  abilityCell:  { width: '30%', flexGrow: 1, borderWidth: 1, padding: SPACING.sm, alignItems: 'center', gap: 2, borderRadius: 10 },
  abilityCellAbbr:  { fontSize: 9, letterSpacing: 2, fontWeight: '700' },
  abilityCellScore: { fontSize: 26, fontWeight: '900', lineHeight: 30 },
  abilityCellMod:   { fontSize: 15, fontWeight: '700' },

  // Saves (2-column)
  savesGrid2Col:{ flexDirection: 'row', flexWrap: 'wrap' },
  saveRow2:     { width: '50%', flexDirection: 'row', alignItems: 'center', paddingVertical: 7, gap: SPACING.xs },
  profDot:      { fontSize: 14, width: 16, textAlign: 'center' },
  saveLabel2:   { flex: 1, fontSize: 12 },
  saveMod2:     { fontSize: 14, fontWeight: '700', width: 30, textAlign: 'right' },

  // Actions tab
  actionPills:  { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginTop: SPACING.xs },
  actionPill:   { borderWidth: 1, borderRadius: 20, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2 },
  actionPillText:{ fontSize: 13 },
  skillNote:    { fontSize: 9, letterSpacing: 0.5 },
  skillRow:     { flexDirection: 'row', alignItems: 'center', paddingVertical: 7, gap: SPACING.xs },
  abilityDot:   { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  skillName:    { flex: 1, fontSize: 13 },
  abilityAbbr:  { fontSize: 9, letterSpacing: 1.5, width: 28 },
  skillMod:     { fontSize: 13, fontWeight: '700', width: 34, textAlign: 'right' },

  // Quick dice
  diceGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginVertical: SPACING.sm },
  quickDieBtn:  { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderWidth: 1, borderRadius: 8, alignItems: 'center', minWidth: 48 },
  quickDieText: { fontSize: 13, fontWeight: '700' },
  logTitle:     { fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', marginTop: SPACING.md, marginBottom: SPACING.xs },
  logList:      { gap: SPACING.xs },
  logRow:       { paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs, borderRadius: 6 },
  logText:      { fontSize: 11 },

  // Equipment
  itemRow:      { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, borderBottomWidth: StyleSheet.hairlineWidth },
  itemName:     { flex: 1, fontSize: 14 },
  itemQty:      { fontSize: 11, marginLeft: SPACING.sm },

  // Spells
  slotLevels:   { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginTop: SPACING.xs },
  slotGroup:    { alignItems: 'center', gap: 4 },
  slotLevelLabel:{ fontSize: 9, letterSpacing: 1.5, textTransform: 'uppercase' },
  slotPips:     { flexDirection: 'row', gap: 4 },
  slotPip:      { width: 12, height: 12, borderWidth: 1.5, borderRadius: 6 },
  spellLevelHeading: { fontSize: 9, letterSpacing: 2, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: SPACING.xs },
  spellRow:     { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, gap: SPACING.sm },
  spellPrepToggle: { width: 20, alignItems: 'center' },
  prepIcon:     { fontSize: 14 },
  spellInfo:    { flex: 1, gap: 1 },
  spellName:    { fontSize: 13 },
  spellSchool:  { fontSize: 9, letterSpacing: 1 },
  addSpellForm: { borderWidth: 1, padding: SPACING.md, marginBottom: SPACING.md, gap: SPACING.sm, borderRadius: 10 },
  spellInput:   { borderWidth: 1, paddingHorizontal: SPACING.sm, paddingVertical: 8, fontSize: 14, borderRadius: 6 },
  levelPicker:  { flexDirection: 'row', gap: SPACING.xs },
  levelBtn:     { width: 32, height: 32, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 6 },
  levelBtnText: { fontSize: 11, fontWeight: '700' },
  addSpellBtn:  { borderWidth: 1, paddingVertical: SPACING.sm, alignItems: 'center', borderRadius: 8 },
  addSpellBtnText: { fontSize: 12, letterSpacing: 1, fontWeight: '700' },

  // Notes
  noteText:     { fontSize: 14, lineHeight: 22 },
})
