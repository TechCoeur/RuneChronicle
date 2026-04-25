import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import type {
  CharacterType,
  CreateCharacterInput,
  UpdateCharacterInput,
  CreateCharacterItemInput,
  CreateCharacterRelationshipInput,
} from '@runechronicle/types'
import { supabase } from '../client'
import {
  getMyCharacters,
  getCharacters,
  getCharacter,
  createCharacter,
  updateCharacter,
  deleteCharacter,
  uploadCharacterImage,
  assignCharacterToCampaignMember,
  getCampaignMemberCharacters,
  addCharacterToMember,
  removeCharacterFromMember,
  getCharacterItems,
  addCharacterItem,
  updateCharacterItem,
  removeCharacterItem,
  getCharacterRelationships,
  addCharacterRelationship,
  removeCharacterRelationship,
} from '../characters'

export const characterKeys = {
  mine: () => ['characters', 'mine'] as const,
  all: (campaignId: string) => ['characters', campaignId] as const,
  detail: (id: string) => ['characters', 'detail', id] as const,
  items: (charId: string) => ['character-items', charId] as const,
  relationships: (charId: string) => ['character-relationships', charId] as const,
}

export function useMyCharacters() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: characterKeys.mine(),
    queryFn: () => getMyCharacters(),
  })

  useEffect(() => {
    const channel = supabase
      .channel('my-characters')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'characters' },
        () => { queryClient.invalidateQueries({ queryKey: characterKeys.mine() }) }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [queryClient])

  return query
}

export function useAssignCharacter() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ memberId, characterId }: { memberId: string; characterId: string | null }) =>
      assignCharacterToCampaignMember(memberId, characterId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] })
    },
  })
}

// ── Multi-character membership ────────────────────────────────────────────────

export const memberCharacterKeys = {
  forMember: (memberId: string) => ['member-characters', memberId] as const,
}

export function useMemberCharacters(memberId: string | undefined) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: memberCharacterKeys.forMember(memberId ?? ''),
    queryFn: () => getCampaignMemberCharacters(memberId!),
    enabled: !!memberId,
  })

  useEffect(() => {
    if (!memberId) return
    const channel = supabase
      .channel(`member-characters-${memberId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'campaign_member_characters',
          filter: `member_id=eq.${memberId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: memberCharacterKeys.forMember(memberId) })
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [memberId, queryClient])

  return query
}

export function useAddMemberCharacter() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      memberId,
      characterId,
      campaignId,
    }: {
      memberId: string
      characterId: string
      campaignId: string
    }) => addCharacterToMember(memberId, characterId, campaignId),
    onSuccess: (_data, { memberId }) => {
      queryClient.invalidateQueries({ queryKey: memberCharacterKeys.forMember(memberId) })
    },
  })
}

export function useRemoveMemberCharacter() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      memberId,
      characterId,
    }: {
      memberId: string
      characterId: string
    }) => removeCharacterFromMember(memberId, characterId),
    onSuccess: (_data, { memberId }) => {
      queryClient.invalidateQueries({ queryKey: memberCharacterKeys.forMember(memberId) })
    },
  })
}

export function useCharacters(campaignId: string, type?: CharacterType) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: [...characterKeys.all(campaignId), type],
    queryFn: () => getCharacters(campaignId, type),
    enabled: !!campaignId,
  })

  useEffect(() => {
    const channel = supabase
      .channel(`characters-${campaignId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'characters', filter: `campaign_id=eq.${campaignId}` },
        () => { queryClient.invalidateQueries({ queryKey: characterKeys.all(campaignId) }) }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [campaignId, queryClient])

  return query
}

export function useCharacter(id: string) {
  return useQuery({
    queryKey: characterKeys.detail(id),
    queryFn: () => getCharacter(id),
    enabled: !!id,
  })
}

export function useCreateCharacter() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateCharacterInput) => createCharacter(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: characterKeys.mine() })
      if (data.campaign_id) {
        queryClient.invalidateQueries({ queryKey: characterKeys.all(data.campaign_id) })
      }
    },
  })
}

export function useUpdateCharacter() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateCharacterInput }) =>
      updateCharacter(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: characterKeys.detail(data.id) })
      queryClient.invalidateQueries({ queryKey: characterKeys.mine() })
      if (data.campaign_id) {
        queryClient.invalidateQueries({ queryKey: characterKeys.all(data.campaign_id) })
      }
    },
  })
}

export function useDeleteCharacter() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: string; campaignId?: string | null }) => deleteCharacter(id),
    onSuccess: (_data, { id, campaignId }) => {
      queryClient.invalidateQueries({ queryKey: characterKeys.mine() })
      queryClient.invalidateQueries({ queryKey: characterKeys.detail(id) })
      if (campaignId) {
        queryClient.invalidateQueries({ queryKey: characterKeys.all(campaignId) })
      }
    },
  })
}

export function useUploadCharacterImage() {
  return useMutation({
    mutationFn: ({
      characterId,
      uri,
      filename,
    }: {
      characterId: string
      uri: string
      filename: string
    }) => uploadCharacterImage(characterId, uri, filename),
  })
}

export function useCharacterItems(characterId: string) {
  return useQuery({
    queryKey: characterKeys.items(characterId),
    queryFn: () => getCharacterItems(characterId),
    enabled: !!characterId,
  })
}

export function useAddCharacterItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateCharacterItemInput) => addCharacterItem(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: characterKeys.items(data.character_id) })
    },
  })
}

export function useUpdateCharacterItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, characterId, input }: { id: string; characterId: string; input: Partial<CreateCharacterItemInput> }) =>
      updateCharacterItem(id, input),
    onSuccess: (_data, { characterId }) => {
      queryClient.invalidateQueries({ queryKey: characterKeys.items(characterId) })
    },
  })
}

export function useRemoveCharacterItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, characterId }: { id: string; characterId: string }) => removeCharacterItem(id),
    onSuccess: (_data, { characterId }) => {
      queryClient.invalidateQueries({ queryKey: characterKeys.items(characterId) })
    },
  })
}

export function useCharacterRelationships(characterId: string) {
  return useQuery({
    queryKey: characterKeys.relationships(characterId),
    queryFn: () => getCharacterRelationships(characterId),
    enabled: !!characterId,
  })
}

export function useAddCharacterRelationship() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateCharacterRelationshipInput) => addCharacterRelationship(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: characterKeys.relationships(data.character_id_a) })
      queryClient.invalidateQueries({ queryKey: characterKeys.relationships(data.character_id_b) })
    },
  })
}

export function useRemoveCharacterRelationship() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, characterIdA, characterIdB }: { id: string; characterIdA: string; characterIdB: string }) =>
      removeCharacterRelationship(id),
    onSuccess: (_data, { characterIdA, characterIdB }) => {
      queryClient.invalidateQueries({ queryKey: characterKeys.relationships(characterIdA) })
      queryClient.invalidateQueries({ queryKey: characterKeys.relationships(characterIdB) })
    },
  })
}
