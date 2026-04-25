type CharacterAvatarInput = {
  name?: string | null
  race?: string | null
  class?: string | null
  level?: number | null
}

const CLASS_BG: Record<string, string> = {
  barbarian: '7f1d1d',
  bard: '7e22ce',
  cleric: 'd97706',
  druid: '166534',
  fighter: '1f2937',
  monk: '0f766e',
  paladin: '0ea5e9',
  ranger: '365314',
  rogue: '111827',
  sorcerer: '7c3aed',
  warlock: '4c1d95',
  wizard: '1d4ed8',
}

const RACE_BG: Record<string, string> = {
  human: '6b7280',
  elf: '0f766e',
  'half-elf': '0f766e',
  dwarf: '92400e',
  halfling: 'a16207',
  gnome: '9333ea',
  'half-orc': '3f6212',
  tiefling: '7c2d12',
  dragonborn: '9f1239',
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').trim().toLowerCase()
}

function slug(value: string): string {
  return value.replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

export function generateProfileAvatarUrl(seedInput: string): string {
  const seed = slug(seedInput.trim().toLowerCase()) || 'adventurer'
  const params = new URLSearchParams({
    seed,
    size: '256',
    radius: '50',
    backgroundColor: '312e81',
  })
  return `https://api.dicebear.com/9.x/adventurer-neutral/svg?${params.toString()}`
}

export function generateCharacterAvatarUrl(input: CharacterAvatarInput): string {
  const raceKey = normalize(input.race)
  const classKey = normalize(input.class)
  const bg = CLASS_BG[classKey] ?? RACE_BG[raceKey] ?? '1f2937'
  const seed = slug(
    [input.name, raceKey, classKey, String(input.level ?? 1)]
      .filter(Boolean)
      .join('-')
      .toLowerCase()
  ) || 'character'

  const style = classKey === 'wizard' || classKey === 'sorcerer' || classKey === 'warlock'
    ? 'adventurer-neutral'
    : 'adventurer'

  const params = new URLSearchParams({
    seed,
    size: '256',
    radius: '50',
    backgroundColor: bg,
  })

  return `https://api.dicebear.com/9.x/${style}/svg?${params.toString()}`
}

export function generateCharacterAvatarFromPromptUrl(prompt: string, seedInput?: string): string {
  const cleanPrompt = prompt.trim()
  const seed = slug((seedInput ?? cleanPrompt).toLowerCase()) || 'adventurer'
  if (!cleanPrompt) return generateProfileAvatarUrl(seed)

  const finalPrompt = `${cleanPrompt}, fantasy tabletop RPG character portrait, bust shot, detailed face, clean background`
  const params = new URLSearchParams({
    seed,
    width: '512',
    height: '512',
    model: 'flux',
    nologo: 'true',
    enhance: 'true',
  })
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(finalPrompt)}?${params.toString()}`
}
