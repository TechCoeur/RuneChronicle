import type {
  Campaign,
  CampaignStatus,
  CampaignWithDM,
  CreateCampaignInput,
  UpdateCampaignInput,
} from '@runechronicle/types'
import { supabase } from './client'

function withResolvedImage<T extends CampaignWithDM | Campaign>(row: T): T {
  const fallback = (row.settings?.cover_image_url as string | undefined) ?? null
  return {
    ...row,
    image_url: row.image_url ?? fallback,
  }
}

export async function getCampaigns(): Promise<CampaignWithDM[]> {
  const { data, error } = await supabase
    .from('campaigns')
    .select(`
      *,
      dungeon_master:profiles!campaigns_dungeon_master_id_fkey(*)
    `)
    .is('deleted_at', null)
    .order('updated_at', { ascending: false })

  if (error) throw error
  return ((data ?? []) as CampaignWithDM[]).map((row) => withResolvedImage(row))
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
  return withResolvedImage(data as CampaignWithDM)
}

export async function createCampaign(input: CreateCampaignInput): Promise<Campaign> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const dungeonMasterId = input.dungeon_master_id ?? user.id

  const mergedSettings = {
    ...(input.settings ?? {}),
    ...(input.image_url ? { cover_image_url: input.image_url } : {}),
  }

  const { data, error } = await supabase
    .from('campaigns')
    .insert({
      name: input.name,
      description: input.description ?? null,
      dungeon_master_id: dungeonMasterId,
      created_by: user.id,
      settings: mergedSettings,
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

  return withResolvedImage(data as Campaign)
}

export async function updateCampaign(id: string, input: UpdateCampaignInput): Promise<Campaign> {
  let payload: UpdateCampaignInput = { ...input }

  // Backward-compatible cover persistence: keep using settings JSON so
  // this works even if image_url column migration hasn't been applied yet.
  if (input.image_url !== undefined) {
    const { data: current } = await supabase
      .from('campaigns')
      .select('settings')
      .eq('id', id)
      .single()

    payload = {
      ...payload,
      settings: {
        ...((current?.settings as Record<string, unknown>) ?? {}),
        ...(input.settings ?? {}),
        cover_image_url: input.image_url,
      },
    }
    delete (payload as Partial<Campaign>).image_url
  }

  const { data, error } = await supabase
    .from('campaigns')
    .update({
      ...payload,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return withResolvedImage(data as Campaign)
}

export async function uploadCampaignImage(
  campaignId: string,
  uri: string,
  filename: string
): Promise<string> {
  const response = await fetch(uri)
  const blob = await response.blob()
  const arrayBuffer = await blob.arrayBuffer()
  const fileData = new Uint8Array(arrayBuffer)

  // Reuse the existing storage bucket already used by maps.
  const path = `campaigns/${campaignId}/${Date.now()}_${filename}`
  const { error } = await supabase.storage
    .from('maps')
    .upload(path, fileData, { contentType: blob.type, upsert: true })

  if (error) throw error

  const { data } = supabase.storage.from('maps').getPublicUrl(path)
  return data.publicUrl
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

  const { error: updateError } = await supabase
    .from('campaigns')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .is('deleted_at', null)

  if (updateError) throw updateError
}
