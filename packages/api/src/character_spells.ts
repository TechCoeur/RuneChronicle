import { supabase } from './client'
import type { CharacterSpell, CreateCharacterSpellInput } from '@runechronicle/types'

export async function getCharacterSpells(characterId: string): Promise<CharacterSpell[]> {
  const { data, error } = await supabase
    .from('character_spells')
    .select('*')
    .eq('character_id', characterId)
    .order('level', { ascending: true })
    .order('name', { ascending: true })

  if (error) throw error
  return data ?? []
}

export async function addCharacterSpell(
  input: CreateCharacterSpellInput
): Promise<CharacterSpell> {
  const { data, error } = await supabase
    .from('character_spells')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function toggleSpellPrepared(
  id: string,
  current: boolean
): Promise<CharacterSpell> {
  const { data, error } = await supabase
    .from('character_spells')
    .update({ is_prepared: !current })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteCharacterSpell(id: string): Promise<void> {
  const { error } = await supabase
    .from('character_spells')
    .delete()
    .eq('id', id)

  if (error) throw error
}
