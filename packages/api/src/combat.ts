import type {
  Encounter,
  Combatant,
  CreateEncounterInput,
  UpdateEncounterInput,
  CreateCombatantInput,
  UpdateCombatantInput,
} from '@runechronicle/types'
import { supabase } from './client'

// ─── Encounters ───────────────────────────────────────────────────────────────

export async function getEncounters(campaignId: string): Promise<Encounter[]> {
  const { data, error } = await supabase
    .from('encounters')
    .select('*')
    .eq('campaign_id', campaignId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as Encounter[]
}

export async function getEncounter(id: string): Promise<Encounter> {
  const { data, error } = await supabase
    .from('encounters')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data as Encounter
}

export async function createEncounter(input: CreateEncounterInput): Promise<Encounter> {
  const { data, error } = await supabase
    .from('encounters')
    .insert({ status: 'planned', round: 1, ...input })
    .select()
    .single()

  if (error) throw error
  return data as Encounter
}

export async function updateEncounter(id: string, input: UpdateEncounterInput): Promise<Encounter> {
  const { data, error } = await supabase
    .from('encounters')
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
      .from('encounters')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (fallbackError) throw fallbackError
    return fallbackData as Encounter
  }

  return data as Encounter
}

export async function deleteEncounter(id: string): Promise<void> {
  const { error } = await supabase.from('encounters').delete().eq('id', id)
  if (error) throw error
}

export async function nextRound(id: string, currentRound: number): Promise<Encounter> {
  return updateEncounter(id, { round: currentRound + 1 })
}

// ─── Combatants ───────────────────────────────────────────────────────────────

export async function getCombatants(encounterId: string): Promise<Combatant[]> {
  const { data, error } = await supabase
    .from('combatants')
    .select('*')
    .eq('encounter_id', encounterId)
    .order('sort_order')

  if (error) throw error
  return (data ?? []) as Combatant[]
}

export async function addCombatant(input: CreateCombatantInput): Promise<Combatant> {
  const { data, error } = await supabase
    .from('combatants')
    .insert({
      ...input,
      hp_current: input.hp_current ?? input.hp_max ?? 1,
    })
    .select()
    .single()

  if (error) throw error
  return data as Combatant
}

export async function updateCombatant(
  id: string,
  input: UpdateCombatantInput
): Promise<Combatant> {
  const { data, error } = await supabase
    .from('combatants')
    .update(input)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Combatant
}

export async function removeCombatant(id: string): Promise<void> {
  const { error } = await supabase.from('combatants').delete().eq('id', id)
  if (error) throw error
}

export async function updateHP(id: string, newHp: number): Promise<Combatant> {
  return updateCombatant(id, { hp_current: Math.max(0, newHp) })
}

export async function toggleCondition(
  id: string,
  condition: string,
  currentConditions: string[]
): Promise<Combatant> {
  const conditions = currentConditions.includes(condition)
    ? currentConditions.filter((c) => c !== condition)
    : [...currentConditions, condition]
  return updateCombatant(id, { conditions })
}

export async function reorderCombatants(
  updates: Array<{ id: string; sort_order: number; initiative: number }>
): Promise<void> {
  await Promise.all(
    updates.map((update) =>
      supabase
        .from('combatants')
        .update({ sort_order: update.sort_order, initiative: update.initiative })
        .eq('id', update.id)
    )
  )
}
