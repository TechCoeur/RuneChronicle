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

  if (error) throw error
  return data as Session
}

export async function deleteSession(id: string): Promise<void> {
  const { error } = await supabase.from('sessions').delete().eq('id', id)
  if (error) throw error
}
