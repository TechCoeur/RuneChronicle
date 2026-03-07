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

  const { data, error } = await supabase
    .from('campaign_invitations')
    .insert({
      campaign_id: input.campaign_id,
      email: input.email.toLowerCase().trim(),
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

export async function acceptInvitation(token: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  // Find the invitation
  const { data: invitation, error: findError } = await supabase
    .from('campaign_invitations')
    .select('*')
    .eq('token', token)
    .eq('status', 'pending')
    .gt('expires_at', new Date().toISOString())
    .single()

  if (findError || !invitation) throw new Error('Invitation not found or expired')

  // Add user as member
  const { error: memberError } = await supabase
    .from('campaign_members')
    .upsert({
      campaign_id: invitation.campaign_id,
      user_id: user.id,
      role: invitation.role,
      status: 'active',
      invited_at: invitation.created_at,
      joined_at: new Date().toISOString(),
    })

  if (memberError) throw memberError

  // Mark invitation as accepted
  await supabase
    .from('campaign_invitations')
    .update({ status: 'accepted' })
    .eq('id', invitation.id)
}

export async function declineInvitation(token: string): Promise<void> {
  const { error } = await supabase
    .from('campaign_invitations')
    .update({ status: 'declined' })
    .eq('token', token)
    .eq('status', 'pending')

  if (error) throw error
}

export async function cancelInvitation(invitationId: string): Promise<void> {
  const { error } = await supabase
    .from('campaign_invitations')
    .update({ status: 'declined' })
    .eq('id', invitationId)
    .eq('status', 'pending')

  if (error) throw error
}
