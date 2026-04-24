import type {
  CampaignMemberWithProfile,
  CampaignInvitation,
  InviteUserInput,
  MemberRole,
} from '@runechronicle/types'
import { supabase } from './client'

export async function getCampaignMembers(campaignId: string): Promise<CampaignMemberWithProfile[]> {
  const { data, error } = await supabase
    .from('campaign_members')
    .select(`
      *,
      profile:profiles(*)
    `)
    .eq('campaign_id', campaignId)
    .neq('status', 'removed')
    .order('joined_at', { ascending: true })

  if (error) throw error
  return (data ?? []) as CampaignMemberWithProfile[]
}

export async function inviteUser(input: InviteUserInput): Promise<CampaignInvitation> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const normalizedEmail = input.email?.toLowerCase().trim()

  const { data, error } = await supabase
    .from('campaign_invitations')
    .insert({
      campaign_id: input.campaign_id,
      email: normalizedEmail || null,
      role: input.role,
      invited_by: user.id,
    })
    .select()
    .single()

  if (error) throw error
  return data as CampaignInvitation
}

export async function removeMember(campaignId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('campaign_members')
    .update({ status: 'removed' })
    .eq('campaign_id', campaignId)
    .eq('user_id', userId)

  if (error) throw error
}

export async function updateMemberRole(
  campaignId: string,
  userId: string,
  role: MemberRole
): Promise<void> {
  const { error } = await supabase
    .from('campaign_members')
    .update({ role })
    .eq('campaign_id', campaignId)
    .eq('user_id', userId)

  if (error) throw error
}

export async function getPendingInvitations(campaignId: string): Promise<CampaignInvitation[]> {
  const { data, error } = await supabase
    .from('campaign_invitations')
    .select('*')
    .eq('campaign_id', campaignId)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as CampaignInvitation[]
}

export async function getMyInvitations(): Promise<CampaignInvitation[]> {
  const { data: { user } } = await supabase.auth.getUser()
  const email = user?.email?.toLowerCase().trim()
  if (!email) return []

  const { data, error } = await supabase
    .from('campaign_invitations')
    .select('*')
    .eq('email', email)
    .eq('status', 'pending')
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as CampaignInvitation[]
}

export async function acceptInvitation(token: string): Promise<void> {
  const { data, error } = await supabase.rpc('accept_invitation', {
    p_token: token,
  })

  if (error) throw error
  if (data?.error) throw new Error(data.error)
}

export async function declineInvitation(token: string): Promise<void> {
  const { data, error } = await supabase.rpc('decline_invitation', {
    p_token: token,
  })

  if (error) throw error
  if (data?.error) throw new Error(data.error)
}

export async function cancelInvitation(invitationId: string): Promise<void> {
  const { error } = await supabase
    .from('campaign_invitations')
    .update({ status: 'declined' })
    .eq('id', invitationId)
    .eq('status', 'pending')

  if (error) throw error
}

export async function joinPublicCampaign(campaignId: string): Promise<void> {
  const { data, error } = await supabase.rpc('join_public_campaign', {
    p_campaign_id: campaignId,
  })

  if (error) throw error
  if (data?.error) throw new Error(data.error)
}
