import type { Profile } from '@runechronicle/types'
import { supabase } from './client'

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error?.code === 'PGRST116') return null // not found
  if (error) throw error
  return data as Profile
}

export async function updateProfile(
  userId: string,
  input: Partial<Pick<Profile, 'username' | 'display_name' | 'avatar_url' | 'theme_key' | 'dark_mode'>>
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return data as Profile
}

export async function searchProfiles(query: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .or(`username.ilike.%${query}%,display_name.ilike.%${query}%`)
    .limit(10)

  if (error) throw error
  return (data ?? []) as Profile[]
}
