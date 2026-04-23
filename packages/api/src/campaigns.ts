import type {
  Campaign,
  CampaignStatus,
  CampaignWithDM,
  CreateCampaignInput,
  UpdateCampaignInput,
} from '@runechronicle/types'
import { supabase } from './client'

export async function getCampaigns(): Promise<CampaignWithDM[]> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  // Return campaigns where user is the creator OR a member
  const { data, error } = await supabase
    .from('campaigns')
    .select(`
      *,
      dungeon_master:profiles!campaigns_dungeon_master_id_fkey(*)
    `)
    .is('deleted_at', null)
    .or(`created_by.eq.${user.id},id.in.(${await getMemberCampaignIds(user.id)})`)
    .order('updated_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as CampaignWithDM[]
}

async function getMemberCampaignIds(userId: string): Promise<string> {
  const { data } = await supabase
    .from('campaign_members')
    .select('campaign_id')
    .eq('user_id', userId)
    .eq('status', 'active')

  return (data ?? []).map((r: { campaign_id: string }) => r.campaign_id).join(',') || 'null'
}

export async function getCampaign(id: string): Promise<CampaignWithDM> {
  const { data, error } = await supabase
    .from('campaigns')
    .select(`
      *,
      dungeon_master:profiles!campaigns_dungeon_master_id_fkey(*)
    `)
    .eq('id', id)
    .is('deleted_at', null)
    .single()

  if (error) throw error
  return data as CampaignWithDM
}

export async function createCampaign(input: CreateCampaignInput): Promise<Campaign> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const dungeonMasterId = input.dungeon_master_id ?? user.id

  const { data, error } = await supabase
    .from('campaigns')
    .insert({
      name: input.name,
      description: input.description ?? null,
      dungeon_master_id: dungeonMasterId,
      created_by: user.id,
      settings: input.settings ?? {},
    })
    .select()
    .single()

  if (error) throw error

  // Auto-add the creator as dungeon_master member
  await supabase.from('campaign_members').insert({
    campaign_id: data.id,
    user_id: user.id,
    role: 'dungeon_master',
    status: 'active',
    joined_at: new Date().toISOString(),
  })

  return data as Campaign
}

export async function updateCampaign(id: string, input: UpdateCampaignInput): Promise<Campaign> {
  const { data, error } = await supabase
    .from('campaigns')
    .update({
      ...input,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Campaign
}

export async function updateCampaignStatus(
  id: string,
  newStatus: CampaignStatus
): Promise<Campaign> {
  const timestamps: Partial<Campaign> = {}

  if (newStatus === 'active') timestamps.started_at = new Date().toISOString()
  if (newStatus === 'ended') timestamps.ended_at = new Date().toISOString()
  if (newStatus === 'archived') timestamps.archived_at = new Date().toISOString()

  const { data, error } = await supabase
    .from('campaigns')
    .update({
      status: newStatus,
      ...timestamps,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Campaign
}

export async function deleteCampaign(id: string): Promise<void> {
  const { error: rpcError } = await supabase.rpc('soft_delete_campaign', {
    p_campaign_id: id,
  })

  if (!rpcError) return

  // Backward-compatible fallback for environments where the RPC
  // hasn't been deployed yet.
  const rpcMissing =
    rpcError.message?.includes('Could not find the function') ||
    rpcError.message?.includes('soft_delete_campaign')

  if (!rpcMissing) throw rpcError

  const { data, error: updateError } = await supabase
    .from('campaigns')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .is('deleted_at', null)
    .select('id')
    .maybeSingle()

  if (updateError) throw updateError
  if (!data) throw new Error('Unable to delete campaign')
}
