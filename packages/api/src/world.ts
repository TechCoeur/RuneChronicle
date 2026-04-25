import type {
  Location,
  Faction,
  FactionMember,
  LoreEntry,
  CreateLocationInput,
  UpdateLocationInput,
  CreateFactionInput,
  UpdateFactionInput,
  CreateLoreEntryInput,
  UpdateLoreEntryInput,
  CreateFactionMemberInput,
} from '@runechronicle/types'
import { supabase } from './client'

// ─── Locations ────────────────────────────────────────────────────────────────

export async function getLocations(campaignId: string): Promise<Location[]> {
  const { data, error } = await supabase
    .from('locations')
    .select('*')
    .eq('campaign_id', campaignId)
    .order('name')

  if (error) throw error
  return (data ?? []) as Location[]
}

export async function createLocation(input: CreateLocationInput): Promise<Location> {
  const { data, error } = await supabase
    .from('locations')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as Location
}

export async function updateLocation(id: string, input: UpdateLocationInput): Promise<Location> {
  const { data, error } = await supabase
    .from('locations')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    const errorText = `${error.code ?? ''} ${error.message ?? ''} ${error.details ?? ''}`.toLowerCase()
    const missingUpdatedAt =
      errorText.includes('updated_at') ||
      (errorText.includes('column') && errorText.includes('does not exist'))

    if (!missingUpdatedAt) throw error

    const { data: fallbackData, error: fallbackError } = await supabase
      .from('locations')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (fallbackError) throw fallbackError
    return fallbackData as Location
  }

  return data as Location
}

export async function deleteLocation(id: string): Promise<void> {
  const { error } = await supabase.from('locations').delete().eq('id', id)
  if (error) throw error
}

export async function uploadLocationImage(
  campaignId: string,
  locationId: string,
  uri: string,
  filename: string
): Promise<string> {
  const response = await fetch(uri)
  const blob = await response.blob()
  const arrayBuffer = await blob.arrayBuffer()
  const fileData = new Uint8Array(arrayBuffer)

  const safeName = filename.replace(/[^\w.\-]/g, '_')
  const path = `locations/${campaignId}/${locationId}/${Date.now()}_${safeName}`
  const { error } = await supabase.storage
    .from('maps')
    .upload(path, fileData, { contentType: blob.type || 'image/jpeg', upsert: true })

  if (error) throw error

  const { data } = supabase.storage.from('maps').getPublicUrl(path)
  return data.publicUrl
}

// ─── Factions ─────────────────────────────────────────────────────────────────

export async function getFactions(campaignId: string): Promise<Faction[]> {
  const { data, error } = await supabase
    .from('factions')
    .select('*')
    .eq('campaign_id', campaignId)
    .order('name')

  if (error) throw error
  return (data ?? []) as Faction[]
}

export async function createFaction(input: CreateFactionInput): Promise<Faction> {
  const { data, error } = await supabase
    .from('factions')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as Faction
}

export async function updateFaction(id: string, input: UpdateFactionInput): Promise<Faction> {
  const { data, error } = await supabase
    .from('factions')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Faction
}

export async function deleteFaction(id: string): Promise<void> {
  const { error } = await supabase.from('factions').delete().eq('id', id)
  if (error) throw error
}

export async function uploadFactionImage(
  campaignId: string,
  factionId: string,
  uri: string,
  filename: string
): Promise<string> {
  const response = await fetch(uri)
  const blob = await response.blob()
  const arrayBuffer = await blob.arrayBuffer()
  const fileData = new Uint8Array(arrayBuffer)

  const safeName = filename.replace(/[^\w.\-]/g, '_')
  const path = `factions/${campaignId}/${factionId}/${Date.now()}_${safeName}`
  const { error } = await supabase.storage
    .from('maps')
    .upload(path, fileData, { contentType: blob.type || 'image/jpeg', upsert: true })

  if (error) throw error

  const { data } = supabase.storage.from('maps').getPublicUrl(path)
  return data.publicUrl
}

export async function getFactionMembers(factionId: string): Promise<FactionMember[]> {
  const { data, error } = await supabase
    .from('faction_members')
    .select('*')
    .eq('faction_id', factionId)

  if (error) throw error
  return (data ?? []) as FactionMember[]
}

export async function addFactionMember(input: CreateFactionMemberInput): Promise<FactionMember> {
  const { data, error } = await supabase
    .from('faction_members')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as FactionMember
}

export async function removeFactionMember(id: string): Promise<void> {
  const { error } = await supabase.from('faction_members').delete().eq('id', id)
  if (error) throw error
}

// ─── Lore Entries ─────────────────────────────────────────────────────────────

export async function getLoreEntries(campaignId: string): Promise<LoreEntry[]> {
  const { data, error } = await supabase
    .from('lore_entries')
    .select('*')
    .eq('campaign_id', campaignId)
    .order('title')

  if (error) throw error
  return (data ?? []) as LoreEntry[]
}

export async function createLoreEntry(input: CreateLoreEntryInput): Promise<LoreEntry> {
  const { data, error } = await supabase
    .from('lore_entries')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as LoreEntry
}

export async function updateLoreEntry(id: string, input: UpdateLoreEntryInput): Promise<LoreEntry> {
  const { data, error } = await supabase
    .from('lore_entries')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as LoreEntry
}

export async function deleteLoreEntry(id: string): Promise<void> {
  const { error } = await supabase.from('lore_entries').delete().eq('id', id)
  if (error) throw error
}
