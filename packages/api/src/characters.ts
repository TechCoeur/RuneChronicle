import type {
  Character,
  CharacterItem,
  CharacterRelationship,
  CharacterWithPlayer,
  CharacterType,
  CreateCharacterInput,
  UpdateCharacterInput,
  CreateCharacterItemInput,
  CreateCharacterRelationshipInput,
} from '@runechronicle/types'
import { supabase } from './client'

export async function getMyCharacters(): Promise<CharacterWithPlayer[]> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data, error } = await supabase
    .from('characters')
    .select('*, player:profiles!characters_player_id_fkey(*)')
    .or(`player_id.eq.${user.id},created_by.eq.${user.id}`)
    .is('deleted_at', null)
    .order('name')

  if (error) throw error
  return (data ?? []) as CharacterWithPlayer[]
}

export async function getCharacters(
  campaignId: string,
  type?: CharacterType
): Promise<CharacterWithPlayer[]> {
  let query = supabase
    .from('characters')
    .select('*, player:profiles!characters_player_id_fkey(*)')
    .eq('campaign_id', campaignId)
    .is('deleted_at', null)
    .order('name')

  if (type) query = query.eq('type', type)

  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as CharacterWithPlayer[]
}

export async function assignCharacterToCampaignMember(
  memberId: string,
  characterId: string | null
): Promise<void> {
  const { error } = await supabase
    .from('campaign_members')
    .update({ character_id: characterId })
    .eq('id', memberId)

  if (error) throw error
}

export async function getCharacter(id: string): Promise<CharacterWithPlayer> {
  const { data, error } = await supabase
    .from('characters')
    .select('*, player:profiles!characters_player_id_fkey(*)')
    .eq('id', id)
    .is('deleted_at', null)
    .single()

  if (error) throw error
  return data as CharacterWithPlayer
}

export async function createCharacter(input: CreateCharacterInput): Promise<Character> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const defaultStats = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }
  const payload = {
    ...input,
    stats: { ...defaultStats, ...(input.stats ?? {}) },
    hp_max: input.hp_max ?? 1,
    hp_current: input.hp_current ?? (input.hp_max ?? 1),
    ac: input.ac ?? 10,
    speed: input.speed ?? 30,
    created_by: user.id,
    // Global PCs (no campaign) are always owned by the creator
    player_id: input.player_id ?? (!input.campaign_id ? user.id : undefined),
  }

  const { data, error } = await supabase
    .from('characters')
    .insert(payload)
    .select()
    .single()

  if (error) {
    const errorText = `${error.code ?? ''} ${error.message ?? ''} ${error.details ?? ''} ${error.hint ?? ''}`.toLowerCase()
    const missingAdvancedColumns =
      errorText.includes('save_proficiencies') ||
      errorText.includes('skill_proficiencies') ||
      errorText.includes('expertise') ||
      errorText.includes('spell_slots') ||
      errorText.includes('column') && errorText.includes('does not exist')

    if (!missingAdvancedColumns) throw error

    // Backward-compatible retry for environments where migration 018 was not applied yet.
    const fallbackPayload = { ...payload } as any
    delete fallbackPayload.save_proficiencies
    delete fallbackPayload.skill_proficiencies
    delete fallbackPayload.expertise
    delete fallbackPayload.spell_slots

    const { data: fallbackData, error: fallbackError } = await supabase
      .from('characters')
      .insert(fallbackPayload)
      .select()
      .single()

    if (fallbackError) throw fallbackError
    return fallbackData as Character
  }

  return data as Character
}

export async function updateCharacter(id: string, input: UpdateCharacterInput): Promise<Character> {
  const { data, error } = await supabase
    .from('characters')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Character
}

export async function deleteCharacter(id: string): Promise<void> {
  const { data, error } = await supabase
    .from('characters')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle()

  if (error) throw error
  if (!data) {
    throw new Error('Unable to delete character. You may not have permission.')
  }
}

export async function uploadCharacterImage(
  characterId: string,
  uri: string,
  filename: string
): Promise<string> {
  const response = await fetch(uri)
  const blob = await response.blob()
  const arrayBuffer = await blob.arrayBuffer()
  const fileData = new Uint8Array(arrayBuffer)

  const safeName = filename.replace(/[^\w.\-]/g, '_')
  const path = `characters/${characterId}/${Date.now()}_${safeName}`
  const { error } = await supabase.storage
    .from('maps')
    .upload(path, fileData, { contentType: blob.type || 'image/jpeg', upsert: true })

  if (error) throw error

  const { data } = supabase.storage.from('maps').getPublicUrl(path)
  return data.publicUrl
}

// ─── Campaign Member Characters (multi-character) ─────────────────────────────

export async function getCampaignMemberCharacters(memberId: string): Promise<Character[]> {
  const { data, error } = await supabase
    .from('campaign_member_characters')
    .select('character:characters(*)')
    .eq('member_id', memberId)
    .order('added_at')

  if (error) throw error
  return ((data ?? []) as any[]).map((r) => r.character) as Character[]
}

export async function addCharacterToMember(
  memberId: string,
  characterId: string,
  campaignId: string
): Promise<void> {
  const { error } = await supabase
    .from('campaign_member_characters')
    .insert({ member_id: memberId, character_id: characterId, campaign_id: campaignId })

  if (error) throw error
}

export async function removeCharacterFromMember(
  memberId: string,
  characterId: string
): Promise<void> {
  const { error } = await supabase
    .from('campaign_member_characters')
    .delete()
    .eq('member_id', memberId)
    .eq('character_id', characterId)

  if (error) throw error
}

// ─── Character Items ───────────────────────────────────────────────────────────

export async function getCharacterItems(characterId: string): Promise<CharacterItem[]> {
  const { data, error } = await supabase
    .from('character_items')
    .select('*')
    .eq('character_id', characterId)
    .order('name')

  if (error) throw error
  return (data ?? []) as CharacterItem[]
}

export async function addCharacterItem(input: CreateCharacterItemInput): Promise<CharacterItem> {
  const { data, error } = await supabase
    .from('character_items')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as CharacterItem
}

export async function updateCharacterItem(
  id: string,
  input: Partial<CreateCharacterItemInput>
): Promise<CharacterItem> {
  const { data, error } = await supabase
    .from('character_items')
    .update(input)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as CharacterItem
}

export async function removeCharacterItem(id: string): Promise<void> {
  const { error } = await supabase.from('character_items').delete().eq('id', id)
  if (error) throw error
}

// ─── Character Relationships ───────────────────────────────────────────────────

export async function getCharacterRelationships(
  characterId: string
): Promise<CharacterRelationship[]> {
  const { data, error } = await supabase
    .from('character_relationships')
    .select('*')
    .or(`character_id_a.eq.${characterId},character_id_b.eq.${characterId}`)

  if (error) throw error
  return (data ?? []) as CharacterRelationship[]
}

export async function addCharacterRelationship(
  input: CreateCharacterRelationshipInput
): Promise<CharacterRelationship> {
  const { data, error } = await supabase
    .from('character_relationships')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as CharacterRelationship
}

export async function removeCharacterRelationship(id: string): Promise<void> {
  const { error } = await supabase.from('character_relationships').delete().eq('id', id)
  if (error) throw error
}
