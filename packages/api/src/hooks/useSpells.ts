import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { CreateCharacterSpellInput } from '@runechronicle/types'
import {
  getCharacterSpells,
  addCharacterSpell,
  toggleSpellPrepared,
  deleteCharacterSpell,
} from '../character_spells'

export const spellKeys = {
  all: (charId: string) => ['character_spells', charId] as const,
}

export function useCharacterSpells(characterId?: string) {
  return useQuery({
    queryKey: spellKeys.all(characterId ?? ''),
    queryFn: () => getCharacterSpells(characterId!),
    enabled: !!characterId,
  })
}

export function useAddCharacterSpell() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateCharacterSpellInput) => addCharacterSpell(input),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: spellKeys.all(data.character_id) })
    },
  })
}

export function useToggleSpellPrepared() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, characterId, current }: { id: string; characterId: string; current: boolean }) =>
      toggleSpellPrepared(id, current),
    onSuccess: (_data, { characterId }) => {
      qc.invalidateQueries({ queryKey: spellKeys.all(characterId) })
    },
  })
}

export function useDeleteCharacterSpell() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: string; characterId: string }) => deleteCharacterSpell(id),
    onSuccess: (_data, { characterId }) => {
      qc.invalidateQueries({ queryKey: spellKeys.all(characterId) })
    },
  })
}
