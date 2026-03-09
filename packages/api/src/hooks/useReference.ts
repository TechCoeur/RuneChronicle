import { useQuery } from '@tanstack/react-query'
import { searchSpells, getSpell, searchMonsters, getMonster, searchMagicItems, getMagicItem } from '../reference'

const STALE_TIME = 10 * 60 * 1000 // 10 minutes — Open5e data rarely changes

export const referenceKeys = {
  spells: (query: string, page: number) => ['reference', 'spells', query, page] as const,
  spell: (slug: string) => ['reference', 'spell', slug] as const,
  monsters: (query: string, page: number) => ['reference', 'monsters', query, page] as const,
  monster: (slug: string) => ['reference', 'monster', slug] as const,
  items: (query: string, page: number) => ['reference', 'items', query, page] as const,
  item: (slug: string) => ['reference', 'item', slug] as const,
}

export function useSpells(query: string, page = 1) {
  return useQuery({
    queryKey: referenceKeys.spells(query, page),
    queryFn: () => searchSpells(query, page),
    staleTime: STALE_TIME,
    enabled: query.length >= 2,
  })
}

export function useSpell(slug: string) {
  return useQuery({
    queryKey: referenceKeys.spell(slug),
    queryFn: () => getSpell(slug),
    staleTime: STALE_TIME,
    enabled: !!slug,
  })
}

export function useMonsters(query: string, page = 1) {
  return useQuery({
    queryKey: referenceKeys.monsters(query, page),
    queryFn: () => searchMonsters(query, page),
    staleTime: STALE_TIME,
    enabled: query.length >= 2,
  })
}

export function useMonster(slug: string) {
  return useQuery({
    queryKey: referenceKeys.monster(slug),
    queryFn: () => getMonster(slug),
    staleTime: STALE_TIME,
    enabled: !!slug,
  })
}

export function useMagicItems(query: string, page = 1) {
  return useQuery({
    queryKey: referenceKeys.items(query, page),
    queryFn: () => searchMagicItems(query, page),
    staleTime: STALE_TIME,
    enabled: query.length >= 2,
  })
}

export function useMagicItem(slug: string) {
  return useQuery({
    queryKey: referenceKeys.item(slug),
    queryFn: () => getMagicItem(slug),
    staleTime: STALE_TIME,
    enabled: !!slug,
  })
}
