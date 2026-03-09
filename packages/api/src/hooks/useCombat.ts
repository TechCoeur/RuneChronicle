import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import type {
  CreateEncounterInput, UpdateEncounterInput,
  CreateCombatantInput, UpdateCombatantInput,
} from '@runechronicle/types'
import { supabase } from '../client'
import {
  getEncounters, getEncounter, createEncounter, updateEncounter, deleteEncounter, nextRound,
  getCombatants, addCombatant, updateCombatant, removeCombatant, updateHP, toggleCondition, reorderCombatants,
} from '../combat'

export const combatKeys = {
  all: (campaignId: string) => ['encounters', campaignId] as const,
  detail: (id: string) => ['encounters', 'detail', id] as const,
  combatants: (encounterId: string) => ['combatants', encounterId] as const,
}

export function useEncounters(campaignId: string) {
  return useQuery({
    queryKey: combatKeys.all(campaignId),
    queryFn: () => getEncounters(campaignId),
    enabled: !!campaignId,
  })
}

export function useEncounter(id: string) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: combatKeys.detail(id),
    queryFn: () => getEncounter(id),
    enabled: !!id,
  })

  useEffect(() => {
    if (!id) return
    const channel = supabase
      .channel(`encounter-${id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'encounters', filter: `id=eq.${id}` },
        () => { queryClient.invalidateQueries({ queryKey: combatKeys.detail(id) }) }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [id, queryClient])

  return query
}

export function useCreateEncounter() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateEncounterInput) => createEncounter(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: combatKeys.all(data.campaign_id) })
    },
  })
}

export function useUpdateEncounter() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateEncounterInput }) =>
      updateEncounter(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: combatKeys.detail(data.id) })
      queryClient.invalidateQueries({ queryKey: combatKeys.all(data.campaign_id) })
    },
  })
}

export function useDeleteEncounter() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, campaignId }: { id: string; campaignId: string }) => deleteEncounter(id),
    onSuccess: (_data, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: combatKeys.all(campaignId) })
    },
  })
}

export function useNextRound() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, currentRound }: { id: string; currentRound: number }) =>
      nextRound(id, currentRound),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: combatKeys.detail(data.id) })
    },
  })
}

export function useCombatants(encounterId: string) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: combatKeys.combatants(encounterId),
    queryFn: () => getCombatants(encounterId),
    enabled: !!encounterId,
  })

  useEffect(() => {
    if (!encounterId) return
    const channel = supabase
      .channel(`combatants-${encounterId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'combatants', filter: `encounter_id=eq.${encounterId}` },
        () => { queryClient.invalidateQueries({ queryKey: combatKeys.combatants(encounterId) }) }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [encounterId, queryClient])

  return query
}

export function useAddCombatant() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateCombatantInput) => addCombatant(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: combatKeys.combatants(data.encounter_id) })
    },
  })
}

export function useUpdateCombatant() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, encounterId, input }: { id: string; encounterId: string; input: UpdateCombatantInput }) =>
      updateCombatant(id, input),
    onSuccess: (_data, { encounterId }) => {
      queryClient.invalidateQueries({ queryKey: combatKeys.combatants(encounterId) })
    },
  })
}

export function useRemoveCombatant() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, encounterId }: { id: string; encounterId: string }) => removeCombatant(id),
    onSuccess: (_data, { encounterId }) => {
      queryClient.invalidateQueries({ queryKey: combatKeys.combatants(encounterId) })
    },
  })
}

export function useUpdateHP() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, encounterId, newHp }: { id: string; encounterId: string; newHp: number }) =>
      updateHP(id, newHp),
    onSuccess: (_data, { encounterId }) => {
      queryClient.invalidateQueries({ queryKey: combatKeys.combatants(encounterId) })
    },
  })
}

export function useToggleCondition() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id, encounterId, condition, currentConditions,
    }: { id: string; encounterId: string; condition: string; currentConditions: string[] }) =>
      toggleCondition(id, condition, currentConditions),
    onSuccess: (_data, { encounterId }) => {
      queryClient.invalidateQueries({ queryKey: combatKeys.combatants(encounterId) })
    },
  })
}

export function useReorderCombatants() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      encounterId,
      updates,
    }: { encounterId: string; updates: Array<{ id: string; sort_order: number; initiative: number }> }) =>
      reorderCombatants(updates),
    onSuccess: (_data, { encounterId }) => {
      queryClient.invalidateQueries({ queryKey: combatKeys.combatants(encounterId) })
    },
  })
}
