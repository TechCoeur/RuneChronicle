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
  created_at: string
  updated_at: string
}

export interface Campaign {
  id: string
  name: string
  description: string | null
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
  invited_at: string | null
  joined_at: string
}

export interface CampaignInvitation {
  id: string
  campaign_id: string
  email: string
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
  dungeon_master_id?: string
  settings?: Record<string, unknown>
}

export interface UpdateCampaignInput {
  name?: string
  description?: string
  dungeon_master_id?: string
  settings?: Record<string, unknown>
}

export interface InviteUserInput {
  campaign_id: string
  email: string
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
