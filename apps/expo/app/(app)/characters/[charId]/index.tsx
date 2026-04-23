import { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Platform,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { useCharacter, useCharacterItems, useUpdateCharacter } from '@runechronicle/api'
import type { CharacterItem, D6Stats } from '@runechronicle/types'
import { StatBlock } from '@/components/StatBlock'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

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

// ─── Tab type ─────────────────────────────────────────────────────────────────

type Tab = 'stats' | 'saves' | 'skills' | 'equipment' | 'notes'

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

  const TABS: { key: Tab; label: string }[] = [
    { key: 'stats',     label: 'STATS' },
    { key: 'saves',     label: 'SAVES' },
    { key: 'skills',    label: 'SKILLS' },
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

        {/* ── Tab Bar ──────────────────────────────────────────── */}
        <View style={[styles.tabBar, { backgroundColor: c.panel, borderColor: c.border }]}>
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
        </View>

        {/* ── Tab Content ──────────────────────────────────────── */}
        <View style={[styles.tabContent, isWeb && styles.tabContentWeb]}>

          {/* ── WEB: always show all panels in 3-column grid ── */}
          {isWeb ? (
            <>
              {/* Column 1: Ability Scores */}
              <View style={styles.webCol}>
                <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
                  <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                    ABILITY SCORES
                  </Text>
                  <StatBlock stats={character.stats} level={character.level} />
                </View>
              </View>

              {/* Column 2: Saving Throws + Actions */}
              <View style={styles.webCol}>
                <SavesPanel stats={character.stats} profBonus={profBonus} c={c} b={b} theme={theme} />
                <View style={{ height: SPACING.md }} />
                <ActionsPanel c={c} b={b} theme={theme} />
              </View>

              {/* Column 3: Skills */}
              <View style={styles.webCol}>
                <SkillsPanel stats={character.stats} c={c} b={b} theme={theme} />
              </View>
            </>
          ) : (
            <>
          {/* STATS TAB */}
          {activeTab === 'stats' && (
            <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
              <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                ABILITY SCORES
              </Text>
              <StatBlock stats={character.stats} level={character.level} />
            </View>
          )}

          {/* SAVES TAB */}
          {activeTab === 'saves' && (
            <SavesPanel stats={character.stats} profBonus={profBonus} c={c} b={b} theme={theme} />
          )}

          {/* SKILLS TAB */}
          {activeTab === 'skills' && (
            <SkillsPanel stats={character.stats} c={c} b={b} theme={theme} />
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
    </View>
  )
}

// ─── Panel sub-components ─────────────────────────────────────────────────────

type PanelProps = { stats: D6Stats; profBonus: number; c: any; b: any; theme: any }
type NoProfPanelProps = Omit<PanelProps, 'profBonus'>

function SavesPanel({ stats, profBonus, c, b, theme }: PanelProps) {
  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
      <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
        SAVING THROWS
      </Text>
      <Text style={[styles.savesNote, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
        Base · add Prof +{profBonus} if proficient
      </Text>
      <View style={styles.savesGrid}>
        {SAVING_THROWS.map(({ ability, label }) => {
          const modNum = getModNum(stats[ability])
          const modStr = getMod(stats[ability])
          const color = ABILITY_COLORS[ability]
          return (
            <View key={ability} style={[styles.saveRow, { borderBottomColor: c.border + '44' }]}>
              <View style={[styles.saveDot, { backgroundColor: color }]} />
              <Text style={[styles.saveLabel, { color: c.text, fontFamily: theme.fonts.body.family }]}>
                {label}
              </Text>
              <Text style={[styles.saveAbbrShort, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                {ability.toUpperCase()}
              </Text>
              <Text style={[styles.saveMod, { color: modNum >= 0 ? c.success : c.danger, fontFamily: theme.fonts.heading.family }]}>
                {modStr}
              </Text>
            </View>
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

function SkillsPanel({ stats, c, b, theme }: NoProfPanelProps) {
  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
      <View style={styles.skillsHeader}>
        <Text style={[styles.cardTitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
          SKILLS
        </Text>
        <Text style={[styles.skillsNote, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
          Base modifiers
        </Text>
      </View>
      <View style={styles.skillsGrid}>
        {SKILLS.map((skill) => {
          const ability = skill.ability as keyof D6Stats
          const modNum = getModNum(stats[ability])
          const modStr = getMod(stats[ability])
          const isPositive = modNum >= 0
          return (
            <View key={skill.name} style={styles.skillRow}>
              <View style={[styles.abilityDot, { backgroundColor: ABILITY_COLORS[ability] }]} />
              <Text style={[styles.skillName, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                {skill.name}
              </Text>
              <Text style={[styles.abilityAbbr, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                {ability.toUpperCase()}
              </Text>
              <Text style={[styles.skillMod, { color: isPositive ? c.success : c.danger, fontFamily: theme.fonts.heading.family }]}>
                {modStr}
              </Text>
            </View>
          )
        })}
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
  tabBtn:         { flex: 1, paddingVertical: SPACING.sm, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  tabBtnActive:   { borderWidth: 1 },
  tabText:        { fontSize: 10, letterSpacing: 1 },

  // Tab content
  tabContent:     { padding: SPACING.lg },
  tabContentWeb:  { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  webCol:         { flex: 1, minWidth: 240 },
  card:           { borderWidth: 1, padding: SPACING.md },
  cardTitle:      { fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', marginBottom: SPACING.sm },

  // Saving throws
  savesNote:      { fontSize: 9, letterSpacing: 0.5, marginBottom: SPACING.sm },
  savesGrid:      { gap: 0 },
  saveRow:        { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, gap: SPACING.xs },
  saveDot:        { width: 8, height: 8, borderRadius: 4 },
  saveLabel:      { flex: 1, fontSize: 13 },
  saveAbbrShort:  { fontSize: 9, letterSpacing: 1.5, width: 28 },
  saveMod:        { fontSize: 15, fontWeight: '700', width: 34, textAlign: 'right' },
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
})
