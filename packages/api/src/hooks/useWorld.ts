import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type {
  CreateLocationInput, UpdateLocationInput,
  CreateFactionInput, UpdateFactionInput,
  CreateLoreEntryInput, UpdateLoreEntryInput,
  CreateFactionMemberInput,
} from '@runechronicle/types'
import {
  getLocations, createLocation, updateLocation, deleteLocation,
  uploadLocationImage,
  getFactions, createFaction, updateFaction, deleteFaction,
  uploadFactionImage,
  getFactionMembers, addFactionMember, removeFactionMember,
  getLoreEntries, createLoreEntry, updateLoreEntry, deleteLoreEntry,
} from '../world'

export const worldKeys = {
  locations: (campaignId: string) => ['locations', campaignId] as const,
  factions: (campaignId: string) => ['factions', campaignId] as const,
  factionMembers: (factionId: string) => ['faction-members', factionId] as const,
  lore: (campaignId: string) => ['lore', campaignId] as const,
}

// ─── Locations ────────────────────────────────────────────────────────────────

export function useLocations(campaignId: string) {
  return useQuery({
    queryKey: worldKeys.locations(campaignId),
    queryFn: () => getLocations(campaignId),
    enabled: !!campaignId,
  })
}

export function useCreateLocation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateLocationInput) => createLocation(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: worldKeys.locations(data.campaign_id) })
    },
  })
}

export function useUpdateLocation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateLocationInput }) => updateLocation(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: worldKeys.locations(data.campaign_id) })
    },
  })
}

export function useDeleteLocation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, campaignId }: { id: string; campaignId: string }) => deleteLocation(id),
    onSuccess: (_data, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: worldKeys.locations(campaignId) })
    },
  })
}

export function useUploadLocationImage() {
  return useMutation({
    mutationFn: ({
      campaignId,
      locationId,
      uri,
      filename,
    }: {
      campaignId: string
      locationId: string
      uri: string
      filename: string
    }) => uploadLocationImage(campaignId, locationId, uri, filename),
  })
}

// ─── Factions ─────────────────────────────────────────────────────────────────

export function useFactions(campaignId: string) {
  return useQuery({
    queryKey: worldKeys.factions(campaignId),
    queryFn: () => getFactions(campaignId),
    enabled: !!campaignId,
  })
}

export function useCreateFaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateFactionInput) => createFaction(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: worldKeys.factions(data.campaign_id) })
    },
  })
}

export function useUpdateFaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateFactionInput }) => updateFaction(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: worldKeys.factions(data.campaign_id) })
    },
  })
}

export function useDeleteFaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, campaignId }: { id: string; campaignId: string }) => deleteFaction(id),
    onSuccess: (_data, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: worldKeys.factions(campaignId) })
    },
  })
}

export function useUploadFactionImage() {
  return useMutation({
    mutationFn: ({
      campaignId,
      factionId,
      uri,
      filename,
    }: {
      campaignId: string
      factionId: string
      uri: string
      filename: string
    }) => uploadFactionImage(campaignId, factionId, uri, filename),
  })
}

export function useFactionMembers(factionId: string) {
  return useQuery({
    queryKey: worldKeys.factionMembers(factionId),
    queryFn: () => getFactionMembers(factionId),
    enabled: !!factionId,
  })
}

export function useAddFactionMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateFactionMemberInput) => addFactionMember(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: worldKeys.factionMembers(data.faction_id) })
    },
  })
}

export function useRemoveFactionMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, factionId }: { id: string; factionId: string }) => removeFactionMember(id),
    onSuccess: (_data, { factionId }) => {
      queryClient.invalidateQueries({ queryKey: worldKeys.factionMembers(factionId) })
    },
  })
}

// ─── Lore ─────────────────────────────────────────────────────────────────────

export function useLoreEntries(campaignId: string) {
  return useQuery({
    queryKey: worldKeys.lore(campaignId),
    queryFn: () => getLoreEntries(campaignId),
    enabled: !!campaignId,
  })
}

export function useCreateLoreEntry() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateLoreEntryInput) => createLoreEntry(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: worldKeys.lore(data.campaign_id) })
    },
  })
}

export function useUpdateLoreEntry() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateLoreEntryInput }) => updateLoreEntry(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: worldKeys.lore(data.campaign_id) })
    },
  })
}

export function useDeleteLoreEntry() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, campaignId }: { id: string; campaignId: string }) => deleteLoreEntry(id),
    onSuccess: (_data, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: worldKeys.lore(campaignId) })
    },
  })
}
