import type {
  Open5eSpell,
  Open5eMonster,
  Open5eMagicItem,
  Open5eListResponse,
} from '@runechronicle/types'

const BASE_URL = 'https://api.open5e.com/v1'

async function open5eFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`)
  if (!res.ok) throw new Error(`Open5e API error: ${res.status}`)
  return res.json() as Promise<T>
}

// ─── Spells ───────────────────────────────────────────────────────────────────

export async function searchSpells(
  query: string,
  page = 1
): Promise<Open5eListResponse<Open5eSpell>> {
  const params = new URLSearchParams({ search: query, page: String(page), limit: '20' })
  return open5eFetch<Open5eListResponse<Open5eSpell>>(`/spells/?${params}`)
}

export async function getSpell(slug: string): Promise<Open5eSpell> {
  return open5eFetch<Open5eSpell>(`/spells/${slug}/`)
}

// ─── Monsters ─────────────────────────────────────────────────────────────────

export async function searchMonsters(
  query: string,
  page = 1
): Promise<Open5eListResponse<Open5eMonster>> {
  const params = new URLSearchParams({ search: query, page: String(page), limit: '20' })
  return open5eFetch<Open5eListResponse<Open5eMonster>>(`/monsters/?${params}`)
}

export async function getMonster(slug: string): Promise<Open5eMonster> {
  return open5eFetch<Open5eMonster>(`/monsters/${slug}/`)
}

// ─── Magic Items ──────────────────────────────────────────────────────────────

export async function searchMagicItems(
  query: string,
  page = 1
): Promise<Open5eListResponse<Open5eMagicItem>> {
  const params = new URLSearchParams({ search: query, page: String(page), limit: '20' })
  return open5eFetch<Open5eListResponse<Open5eMagicItem>>(`/magicitems/?${params}`)
}

export async function getMagicItem(slug: string): Promise<Open5eMagicItem> {
  return open5eFetch<Open5eMagicItem>(`/magicitems/${slug}/`)
}
