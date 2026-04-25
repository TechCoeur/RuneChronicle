import type { Location } from '@runechronicle/types'

export interface LocationMeta {
  image_url?: string
  map_preview_url?: string
  region?: string
  size?: string
  danger_level?: string
  key_features?: string[]
  connections?: string[]
  related_npc_ids?: string[]
  environment?: string
  population?: string
}

interface LocationEnvelope {
  _rc_location_meta: true
  notes?: string
  meta?: LocationMeta
}

const DEFAULT_META: LocationMeta = {
  region: 'Unknown Region',
  size: 'Unknown',
  danger_level: 'Moderate',
  key_features: [],
  connections: [],
  related_npc_ids: [],
  environment: '',
  population: '',
}

function safeParse(input: string): unknown {
  try {
    return JSON.parse(input)
  } catch {
    return null
  }
}

export function generateLocationImageUrl(seed: string, width = 1200, height = 628): string {
  const safeSeed = encodeURIComponent(seed.trim().toLowerCase().replace(/\s+/g, '-'))
  return `https://picsum.photos/seed/${safeSeed}/${width}/${height}`
}

export function readLocationMeta(location: Pick<Location, 'notes'>): { meta: LocationMeta; notesText: string } {
  const raw = (location.notes ?? '').trim()
  if (!raw) return { meta: { ...DEFAULT_META }, notesText: '' }

  const parsed = safeParse(raw)
  if (
    parsed &&
    typeof parsed === 'object' &&
    '_rc_location_meta' in parsed &&
    (parsed as { _rc_location_meta?: unknown })._rc_location_meta === true
  ) {
    const envelope = parsed as LocationEnvelope
    return {
      meta: { ...DEFAULT_META, ...(envelope.meta ?? {}) },
      notesText: typeof envelope.notes === 'string' ? envelope.notes : '',
    }
  }

  return { meta: { ...DEFAULT_META }, notesText: raw }
}

export function writeLocationMeta(meta: LocationMeta, notesText = ''): string {
  const envelope: LocationEnvelope = {
    _rc_location_meta: true,
    notes: notesText,
    meta: {
      ...DEFAULT_META,
      ...meta,
      key_features: (meta.key_features ?? []).filter(Boolean),
      connections: (meta.connections ?? []).filter(Boolean),
      related_npc_ids: (meta.related_npc_ids ?? []).filter(Boolean),
    },
  }
  return JSON.stringify(envelope)
}
