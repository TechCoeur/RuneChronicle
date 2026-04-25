import type { Faction } from '@runechronicle/types'

export interface FactionMeta {
  image_url?: string
  region?: string
  type?: string
  influence?: string
  allies?: number
  enemies?: number
  neutral?: number
  resources?: {
    military?: string
    political?: string
    wealth?: string
    magic?: string
    support?: string
  }
  goals?: string[]
  relationships?: string[]
  member_character_ids?: string[]
}

interface FactionEnvelope {
  _rc_faction_meta: true
  notes?: string
  meta?: FactionMeta
}

const DEFAULT_META: FactionMeta = {
  region: 'Unknown Region',
  type: 'Faction',
  influence: 'Moderate',
  allies: 0,
  enemies: 0,
  neutral: 0,
  resources: {
    military: 'Moderate',
    political: 'Moderate',
    wealth: 'Moderate',
    magic: 'Moderate',
    support: 'Moderate',
  },
  goals: [],
  relationships: [],
  member_character_ids: [],
}

function safeParse(input: string): unknown {
  try {
    return JSON.parse(input)
  } catch {
    return null
  }
}

export function generateFactionImageUrl(seed: string, width = 1200, height = 460): string {
  const safeSeed = encodeURIComponent(seed.trim().toLowerCase().replace(/\s+/g, '-'))
  return `https://picsum.photos/seed/${safeSeed}/${width}/${height}`
}

export function readFactionMeta(faction: Pick<Faction, 'notes'>): { meta: FactionMeta; notesText: string } {
  const raw = (faction.notes ?? '').trim()
  if (!raw) return { meta: { ...DEFAULT_META }, notesText: '' }

  const parsed = safeParse(raw)
  if (
    parsed &&
    typeof parsed === 'object' &&
    '_rc_faction_meta' in parsed &&
    (parsed as { _rc_faction_meta?: unknown })._rc_faction_meta === true
  ) {
    const envelope = parsed as FactionEnvelope
    return {
      meta: {
        ...DEFAULT_META,
        ...(envelope.meta ?? {}),
        resources: {
          ...DEFAULT_META.resources,
          ...(envelope.meta?.resources ?? {}),
        },
      },
      notesText: typeof envelope.notes === 'string' ? envelope.notes : '',
    }
  }

  return { meta: { ...DEFAULT_META }, notesText: raw }
}

export function writeFactionMeta(meta: FactionMeta, notesText = ''): string {
  const envelope: FactionEnvelope = {
    _rc_faction_meta: true,
    notes: notesText,
    meta: {
      ...DEFAULT_META,
      ...meta,
      resources: {
        ...DEFAULT_META.resources,
        ...(meta.resources ?? {}),
      },
      goals: (meta.goals ?? []).filter(Boolean),
      relationships: (meta.relationships ?? []).filter(Boolean),
      member_character_ids: (meta.member_character_ids ?? []).filter(Boolean),
    },
  }
  return JSON.stringify(envelope)
}
