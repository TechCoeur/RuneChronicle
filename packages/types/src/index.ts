export * from './forum'

// ─── Enums ────────────────────────────────────────────────────────────────────

export type CampaignStatus = 'draft' | 'active' | 'paused' | 'ended' | 'archived'

export type MemberRole = 'dungeon_master' | 'player' | 'observer'

export type MemberStatus = 'invited' | 'active' | 'removed'

export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'expired'

// ─── Database Row Types ────────────────────────────────────────────────────────

export interface Profile {
  id: string
  username: string | null
  display_name: string | null
  avatar_url: string | null
  theme_key: 'parchment' | 'arcane' | 'gothic' | 'heroic' | null
  dark_mode: boolean | null
  created_at: string
  updated_at: string
}

export interface Campaign {
  id: string
  name: string
  description: string | null
  image_url: string | null
  status: CampaignStatus
  created_by: string | null
  dungeon_master_id: string | null
  started_at: string | null
  ended_at: string | null
  archived_at: string | null
  settings: Record<string, unknown>
  deleted_at: string | null
  created_at: string
  updated_at: string
}

export interface CampaignMember {
  id: string
  campaign_id: string
  user_id: string
  role: MemberRole
  status: MemberStatus
  character_id: string | null
  invited_at: string | null
  joined_at: string
}

export interface CampaignInvitation {
  id: string
  campaign_id: string
  email: string | null
  role: MemberRole
  status: InvitationStatus
  invited_by: string | null
  token: string
  created_at: string
  expires_at: string
}

// ─── Joined / UI Types ────────────────────────────────────────────────────────

export interface CampaignWithDM extends Campaign {
  dungeon_master: Profile | null
}

export interface CampaignMemberWithProfile extends CampaignMember {
  profile: Profile
}

export interface CampaignInvitationWithInviter extends CampaignInvitation {
  inviter: Profile | null
}

// ─── Input Types ──────────────────────────────────────────────────────────────

export interface CreateCampaignInput {
  name: string
  description?: string
  image_url?: string
  dungeon_master_id?: string
  settings?: Record<string, unknown>
}

export interface UpdateCampaignInput {
  name?: string
  description?: string
  image_url?: string
  dungeon_master_id?: string
  settings?: Record<string, unknown>
}

export interface InviteUserInput {
  campaign_id: string
  email?: string
  role: MemberRole
}

// ─── Campaign Status Machine ───────────────────────────────────────────────────

export const CAMPAIGN_STATUS_TRANSITIONS: Record<CampaignStatus, CampaignStatus[]> = {
  draft: ['active'],
  active: ['paused', 'ended'],
  paused: ['active', 'ended'],
  ended: ['archived'],
  archived: [],
}

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  draft: 'Draft',
  active: 'Active',
  paused: 'Paused',
  ended: 'Ended',
  archived: 'Archived',
}

export const CAMPAIGN_STATUS_COLORS: Record<CampaignStatus, string> = {
  draft: '#6B7280',   // gray
  active: '#10B981',  // green
  paused: '#F59E0B',  // amber
  ended: '#EF4444',   // red
  archived: '#8B5CF6', // purple
}

export const MEMBER_ROLE_LABELS: Record<MemberRole, string> = {
  dungeon_master: 'Dungeon Master',
  player: 'Player',
  observer: 'Observer',
}

// ─── Auth Types ───────────────────────────────────────────────────────────────

export type AuthProvider = 'google' | 'facebook' | 'magic_link'

export interface AuthUser {
  id: string
  email: string | null
  profile: Profile | null
}

// ─── Character Types ──────────────────────────────────────────────────────────

export type CharacterType = 'pc' | 'npc'

export interface D6Stats {
  str: number
  dex: number
  con: number
  int: number
  wis: number
  cha: number
}

// ─── Spell system ─────────────────────────────────────────────────────────────

export interface SpellSlot {
  level: number   // 1–9
  max:   number
  used:  number
}

export interface CharacterSpell {
  id:           string
  character_id: string
  name:         string
  level:        number          // 0 = cantrip
  school:       string | null
  casting_time: string | null
  range:        string | null
  duration:     string | null
  description:  string | null
  is_prepared:  boolean
  is_known:     boolean
  created_at:   string
}

export interface CreateCharacterSpellInput {
  character_id: string
  name:         string
  level:        number
  school?:      string
  casting_time?: string
  range?:       string
  duration?:    string
  description?: string
  is_prepared?: boolean
  is_known?:    boolean
}

// ─── Character ────────────────────────────────────────────────────────────────

export interface Character {
  id: string
  campaign_id: string | null
  name: string
  type: CharacterType
  race: string | null
  class: string | null
  level: number
  player_id: string | null
  stats: D6Stats
  hp_max: number
  hp_current: number
  ac: number
  speed: number
  description: string | null
  background: string | null
  notes: string | null
  image_url: string | null
  is_alive: boolean
  is_revealed: boolean
  // Proficiency & expertise
  skill_proficiencies: string[]
  save_proficiencies:  string[]
  expertise:           string[]
  // Spell slots
  spell_slots: SpellSlot[]
  created_by: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface CharacterItem {
  id: string
  character_id: string
  name: string
  quantity: number
  description: string | null
  weight: number | null
  value: string | null
  is_equipped: boolean
  created_at: string
}

export interface CharacterRelationship {
  id: string
  character_id_a: string
  character_id_b: string
  relationship_type: string
  notes: string | null
  created_at: string
}

export interface CharacterWithPlayer extends Character {
  player: Profile | null
}

export interface CreateCharacterInput {
  campaign_id?: string
  name: string
  type: CharacterType
  race?: string
  class?: string
  level?: number
  player_id?: string
  stats?: Partial<D6Stats>
  hp_max?: number
  hp_current?: number
  ac?: number
  speed?: number
  description?: string
  background?: string
  notes?: string
  skill_proficiencies?: string[]
  save_proficiencies?: string[]
  expertise?: string[]
  spell_slots?: SpellSlot[]
  image_url?: string
  is_alive?: boolean
  is_revealed?: boolean
}

export interface UpdateCharacterInput {
  name?: string
  race?: string
  class?: string
  level?: number
  player_id?: string | null
  stats?: Partial<D6Stats>
  hp_max?: number
  hp_current?: number
  ac?: number
  speed?: number
  description?: string
  background?: string
  notes?: string
  skill_proficiencies?: string[]
  save_proficiencies?: string[]
  expertise?: string[]
  spell_slots?: SpellSlot[]
  image_url?: string
  is_alive?: boolean
  is_revealed?: boolean
}

export interface AssignCharacterInput {
  memberId: string
  characterId: string | null
}

export interface CampaignMemberCharacter {
  id: string
  campaign_id: string
  member_id: string
  character_id: string
  added_at: string
}

export interface CampaignMemberCharacterWithCharacter extends CampaignMemberCharacter {
  character: Character
}

export interface CreateCharacterItemInput {
  character_id: string
  name: string
  quantity?: number
  description?: string
  weight?: number
  value?: string
  is_equipped?: boolean
}

export interface CreateCharacterRelationshipInput {
  character_id_a: string
  character_id_b: string
  relationship_type: string
  notes?: string
}

// ─── Session Types ────────────────────────────────────────────────────────────

export type SessionStatus = 'planned' | 'completed' | 'cancelled'

export interface Session {
  id: string
  campaign_id: string
  session_number: number | null
  title: string | null
  scheduled_at: string | null
  played_at: string | null
  status: SessionStatus
  summary: string | null
  dm_notes: string | null
  xp_awarded: number
  is_revealed?: boolean
  created_at: string
  updated_at: string
}

export interface CreateSessionInput {
  campaign_id: string
  session_number?: number
  title?: string
  scheduled_at?: string
  played_at?: string
  status?: SessionStatus
  summary?: string
  dm_notes?: string
  xp_awarded?: number
}

export interface UpdateSessionInput {
  session_number?: number
  title?: string
  scheduled_at?: string | null
  played_at?: string | null
  status?: SessionStatus
  summary?: string
  dm_notes?: string
  xp_awarded?: number
  is_revealed?: boolean
}

export const SESSION_STATUS_LABELS: Record<SessionStatus, string> = {
  planned: 'Planned',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export const SESSION_STATUS_COLORS: Record<SessionStatus, string> = {
  planned: '#F59E0B',
  completed: '#10B981',
  cancelled: '#6B7280',
}

// ─── Note Types ───────────────────────────────────────────────────────────────

export interface CampaignNote {
  id: string
  campaign_id: string
  session_id: string | null
  title: string
  content: string | null
  author_id: string | null
  is_shared: boolean
  tags: string[]
  created_at: string
  updated_at: string
}

export interface CreateNoteInput {
  campaign_id: string
  session_id?: string
  title: string
  content?: string
  is_shared?: boolean
  tags?: string[]
}

export interface UpdateNoteInput {
  title?: string
  content?: string
  session_id?: string | null
  is_shared?: boolean
  tags?: string[]
}

// ─── World Building Types ─────────────────────────────────────────────────────

export interface Location {
  id: string
  campaign_id: string
  name: string
  type: string
  description: string | null
  notes: string | null
  parent_location_id: string | null
  is_revealed: boolean
  created_at: string
  updated_at: string
}

export interface Faction {
  id: string
  campaign_id: string
  name: string
  description: string | null
  alignment: string | null
  notes: string | null
  is_revealed: boolean
  created_at: string
  updated_at: string
}

export interface FactionMember {
  id: string
  character_id: string
  faction_id: string
  rank: string | null
  notes: string | null
  created_at: string
}

export interface LoreEntry {
  id: string
  campaign_id: string
  title: string
  content: string | null
  category: string
  is_revealed: boolean
  tags: string[]
  created_at: string
  updated_at: string
}

export interface CreateLocationInput {
  campaign_id: string
  name: string
  type?: string
  description?: string
  notes?: string
  parent_location_id?: string
  is_revealed?: boolean
}

export interface UpdateLocationInput {
  name?: string
  type?: string
  description?: string
  notes?: string
  parent_location_id?: string | null
  is_revealed?: boolean
}

export interface CreateFactionInput {
  campaign_id: string
  name: string
  description?: string
  alignment?: string
  notes?: string
  is_revealed?: boolean
}

export interface UpdateFactionInput {
  name?: string
  description?: string
  alignment?: string
  notes?: string
  is_revealed?: boolean
}

export interface CreateLoreEntryInput {
  campaign_id: string
  title: string
  content?: string
  category?: string
  is_revealed?: boolean
  tags?: string[]
}

export interface UpdateLoreEntryInput {
  title?: string
  content?: string
  category?: string
  is_revealed?: boolean
  tags?: string[]
}

export interface CreateFactionMemberInput {
  character_id: string
  faction_id: string
  rank?: string
  notes?: string
}

// ─── Quest & Timeline Types ───────────────────────────────────────────────────

export type QuestStatus = 'active' | 'completed' | 'failed' | 'hidden'

export interface Quest {
  id: string
  campaign_id: string
  title: string
  description: string | null
  status: QuestStatus
  quest_giver: string | null
  reward: string | null
  notes: string | null
  is_main_story: boolean
  is_revealed: boolean
  related_session_id: string | null
  created_at: string
  updated_at: string
}

export interface StoryArc {
  id: string
  campaign_id: string
  title: string
  description: string | null
  status: 'active' | 'completed'
  created_at: string
  updated_at: string
}

export type TimelineEventType = 'session' | 'battle' | 'story' | 'custom'

export interface TimelineEvent {
  id: string
  campaign_id: string
  session_id: string | null
  title: string
  description: string | null
  in_game_date: string | null
  event_type: TimelineEventType
  created_at: string
}

export interface CreateQuestInput {
  campaign_id: string
  title: string
  description?: string
  status?: QuestStatus
  quest_giver?: string
  reward?: string
  notes?: string
  is_main_story?: boolean
  is_revealed?: boolean
  related_session_id?: string
}

export interface UpdateQuestInput {
  title?: string
  description?: string
  status?: QuestStatus
  quest_giver?: string
  reward?: string
  notes?: string
  is_main_story?: boolean
  is_revealed?: boolean
  related_session_id?: string | null
}

export interface CreateTimelineEventInput {
  campaign_id: string
  session_id?: string
  title: string
  description?: string
  in_game_date?: string
  event_type?: TimelineEventType
}

export interface CreateStoryArcInput {
  campaign_id: string
  title: string
  description?: string
  status?: 'active' | 'completed'
}

export interface UpdateStoryArcInput {
  title?: string
  description?: string
  status?: 'active' | 'completed'
}

export const QUEST_STATUS_LABELS: Record<QuestStatus, string> = {
  active: 'Active',
  completed: 'Completed',
  failed: 'Failed',
  hidden: 'Hidden',
}

export const QUEST_STATUS_COLORS: Record<QuestStatus, string> = {
  active: '#10B981',
  completed: '#8B5CF6',
  failed: '#EF4444',
  hidden: '#6B7280',
}

// ─── Map Types ────────────────────────────────────────────────────────────────

export type MapType = 'world' | 'regional' | 'dungeon'

export interface GameMap {
  id: string
  campaign_id: string
  name: string
  type: MapType
  image_url: string | null
  natural_width: number | null
  natural_height: number | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface MapPin {
  id: string
  map_id: string
  x_pct: number
  y_pct: number
  label: string
  description: string | null
  pin_type: string
  created_at: string
}

export interface CreateMapInput {
  campaign_id: string
  name: string
  type?: MapType
  image_url?: string
  natural_width?: number
  natural_height?: number
  notes?: string
}

export interface UpdateMapInput {
  name?: string
  type?: MapType
  image_url?: string
  natural_width?: number
  natural_height?: number
  notes?: string
}

export interface CreateMapPinInput {
  map_id: string
  x_pct: number
  y_pct: number
  label: string
  description?: string
  pin_type?: string
}

export interface UpdateMapPinInput {
  label?: string
  description?: string
  pin_type?: string
}

// ─── Combat Types ─────────────────────────────────────────────────────────────

export type EncounterStatus = 'planned' | 'active' | 'completed'

export interface Encounter {
  id: string
  campaign_id: string
  session_id: string | null
  name: string
  status: EncounterStatus
  round: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Combatant {
  id: string
  encounter_id: string
  name: string
  initiative: number
  hp_max: number
  hp_current: number
  ac: number
  conditions: string[]
  is_player: boolean
  character_id: string | null
  sort_order: number
  created_at: string
}

export interface CreateEncounterInput {
  campaign_id: string
  session_id?: string
  name: string
  notes?: string
}

export interface UpdateEncounterInput {
  name?: string
  status?: EncounterStatus
  round?: number
  notes?: string
  session_id?: string | null
}

export interface CreateCombatantInput {
  encounter_id: string
  name: string
  initiative?: number
  hp_max?: number
  hp_current?: number
  ac?: number
  is_player?: boolean
  character_id?: string
  sort_order?: number
}

export interface UpdateCombatantInput {
  initiative?: number
  hp_current?: number
  hp_max?: number
  ac?: number
  conditions?: string[]
  sort_order?: number
}

export const ENCOUNTER_STATUS_LABELS: Record<EncounterStatus, string> = {
  planned: 'Planned',
  active: 'Active',
  completed: 'Completed',
}

export const DND_CONDITIONS = [
  'Blinded', 'Charmed', 'Deafened', 'Exhaustion', 'Frightened',
  'Grappled', 'Incapacitated', 'Invisible', 'Paralyzed', 'Petrified',
  'Poisoned', 'Prone', 'Restrained', 'Stunned', 'Unconscious',
] as const

export type DndCondition = typeof DND_CONDITIONS[number]

// ─── Reference Types (Open5e API) ─────────────────────────────────────────────

export interface Open5eSpell {
  slug: string
  name: string
  level: string
  school: string
  casting_time: string
  range: string
  duration: string
  components: string
  concentration: string
  ritual: string
  desc: string
  higher_level: string
  document__title: string
}

export interface Open5eMonster {
  slug: string
  name: string
  size: string
  type: string
  subtype: string
  alignment: string
  armor_class: number
  armor_desc: string
  hit_points: number
  hit_dice: string
  speed: Record<string, number>
  strength: number
  dexterity: number
  constitution: number
  intelligence: number
  wisdom: number
  charisma: number
  challenge_rating: string
  cr: number
  actions: Array<{ name: string; desc: string }>
  document__title: string
}

export interface Open5eMagicItem {
  slug: string
  name: string
  type: string
  rarity: string
  desc: string
  requires_attunement: string
  document__title: string
}

export interface Open5eListResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}
