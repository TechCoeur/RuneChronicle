import type {
  Session,
  CreateSessionInput,
  UpdateSessionInput,
} from '@runechronicle/types'
import { supabase } from './client'

export async function getSessions(campaignId: string): Promise<Session[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('campaign_id', campaignId)
    .order('session_number', { ascending: false, nullsFirst: false })

  if (error) throw error
  return (data ?? []) as Session[]
}

export async function getSession(id: string): Promise<Session> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data as Session
}

export async function createSession(input: CreateSessionInput): Promise<Session> {
  const { data, error } = await supabase
    .from('sessions')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as Session
}

export async function updateSession(id: string, input: UpdateSessionInput): Promise<Session> {
  const { data, error } = await supabase
    .from('sessions')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    const errorText = `${error.code ?? ''} ${error.message ?? ''} ${error.details ?? ''}`.toLowerCase()
    const isMissingColumn =
      errorText.includes('updated_at') ||
      errorText.includes('is_revealed') ||
      (errorText.includes('column') && errorText.includes('does not exist'))

    if (!isMissingColumn) throw error

    // Strip potentially missing columns and retry with stable fields only
    const { is_revealed: _ir, ...stableInput } = input as UpdateSessionInput & { is_revealed?: boolean }
    const { data: fallbackData, error: fallbackError } = await supabase
      .from('sessions')
      .update(stableInput)
      .eq('id', id)
      .select()
      .single()

    if (fallbackError) throw fallbackError
    return fallbackData as Session
  }

  return data as Session
}

export async function deleteSession(id: string): Promise<void> {
  const { error } = await supabase.from('sessions').delete().eq('id', id)
  if (error) throw error
}
