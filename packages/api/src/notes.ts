import type {
  CampaignNote,
  CreateNoteInput,
  UpdateNoteInput,
} from '@runechronicle/types'
import { supabase } from './client'

export async function getNotes(campaignId: string): Promise<CampaignNote[]> {
  const { data, error } = await supabase
    .from('campaign_notes')
    .select('*')
    .eq('campaign_id', campaignId)
    .order('updated_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as CampaignNote[]
}

export async function getNote(id: string): Promise<CampaignNote> {
  const { data, error } = await supabase
    .from('campaign_notes')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data as CampaignNote
}

export async function createNote(input: CreateNoteInput): Promise<CampaignNote> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data, error } = await supabase
    .from('campaign_notes')
    .insert({ ...input, author_id: user.id })
    .select()
    .single()

  if (error) throw error
  return data as CampaignNote
}

export async function updateNote(id: string, input: UpdateNoteInput): Promise<CampaignNote> {
  const { data, error } = await supabase
    .from('campaign_notes')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as CampaignNote
}

export async function deleteNote(id: string): Promise<void> {
  const { error } = await supabase.from('campaign_notes').delete().eq('id', id)
  if (error) throw error
}
