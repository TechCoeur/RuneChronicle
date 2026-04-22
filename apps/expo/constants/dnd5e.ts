/**
 * D&D 5e Core Data — Races, Classes, Standard Array computation
 */

export type StatKey = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha'
export type D6Stats = Record<StatKey, number>

// ─── Standard Array ────────────────────────────────────────────────────────────
export const STANDARD_ARRAY: number[] = [15, 14, 13, 12, 10, 8]

// ─── ASI levels (most classes) ─────────────────────────────────────────────────
const DEFAULT_ASI = [4, 8, 12, 16, 19]
const FIGHTER_ASI = [4, 6, 8, 12, 14, 16, 19]
const ROGUE_ASI   = [4, 8, 10, 12, 16, 19]

export function getAsiCount(className: string, level: number): number {
  const table = className === 'Fighter' ? FIGHTER_ASI
              : className === 'Rogue'   ? ROGUE_ASI
              : DEFAULT_ASI
  return table.filter((l) => l <= level).length
}

// ─── Races ─────────────────────────────────────────────────────────────────────
export interface Race {
  name: string
  bonuses: Partial<D6Stats>
  speed: number
  traits: string
  bonusSummary: string
}

export const RACES: Race[] = [
  { name: 'Human',              bonuses: { str:1,dex:1,con:1,int:1,wis:1,cha:1 }, speed:30, traits:'Versatile — +1 to all ability scores',    bonusSummary:'+1 All' },
  { name: 'Hill Dwarf',         bonuses: { con:2,wis:1 },          speed:25, traits:'Darkvision, Dwarven Resilience, Stonecunning',    bonusSummary:'+2 CON, +1 WIS' },
  { name: 'Mountain Dwarf',     bonuses: { str:2,con:2 },          speed:25, traits:'Darkvision, Dwarven Resilience, Dwarven Armor Training', bonusSummary:'+2 STR, +2 CON' },
  { name: 'High Elf',           bonuses: { dex:2,int:1 },          speed:30, traits:'Darkvision, Keen Senses, Fey Ancestry, Trance',   bonusSummary:'+2 DEX, +1 INT' },
  { name: 'Wood Elf',           bonuses: { dex:2,wis:1 },          speed:35, traits:'Darkvision, Keen Senses, Mask of the Wild, Fleet of Foot', bonusSummary:'+2 DEX, +1 WIS' },
  { name: 'Dark Elf (Drow)',    bonuses: { dex:2,cha:1 },          speed:30, traits:'Superior Darkvision, Sunlight Sensitivity, Drow Magic', bonusSummary:'+2 DEX, +1 CHA' },
  { name: 'Lightfoot Halfling', bonuses: { dex:2,cha:1 },          speed:25, traits:'Lucky, Brave, Halfling Nimbleness, Naturally Stealthy', bonusSummary:'+2 DEX, +1 CHA' },
  { name: 'Stout Halfling',     bonuses: { dex:2,con:1 },          speed:25, traits:'Lucky, Brave, Halfling Nimbleness, Stout Resilience', bonusSummary:'+2 DEX, +1 CON' },
  { name: 'Dragonborn',         bonuses: { str:2,cha:1 },          speed:30, traits:'Draconic Ancestry, Breath Weapon, Damage Resistance', bonusSummary:'+2 STR, +1 CHA' },
  { name: 'Forest Gnome',       bonuses: { int:2,dex:1 },          speed:25, traits:'Darkvision, Gnome Cunning, Natural Illusionist, Speak with Animals', bonusSummary:'+2 INT, +1 DEX' },
  { name: 'Rock Gnome',         bonuses: { int:2,con:1 },          speed:25, traits:'Darkvision, Gnome Cunning, Artificer\'s Lore, Tinker', bonusSummary:'+2 INT, +1 CON' },
  { name: 'Half-Elf',           bonuses: { cha:2,dex:1,wis:1 },    speed:30, traits:'Darkvision, Fey Ancestry, Skill Versatility',     bonusSummary:'+2 CHA, +1 DEX/WIS' },
  { name: 'Half-Orc',           bonuses: { str:2,con:1 },          speed:30, traits:'Darkvision, Menacing, Relentless Endurance, Savage Attacks', bonusSummary:'+2 STR, +1 CON' },
  { name: 'Tiefling',           bonuses: { cha:2,int:1 },          speed:30, traits:'Darkvision, Hellish Resistance, Infernal Legacy', bonusSummary:'+2 CHA, +1 INT' },
  { name: 'Aasimar',            bonuses: { cha:2,wis:1 },          speed:30, traits:'Darkvision, Celestial Resistance, Healing Hands, Light Bearer', bonusSummary:'+2 CHA, +1 WIS' },
  { name: 'Tabaxi',             bonuses: { dex:2,cha:1 },          speed:30, traits:'Darkvision, Feline Agility, Cat\'s Claws, Cat\'s Talent', bonusSummary:'+2 DEX, +1 CHA' },
  { name: 'Goliath',            bonuses: { str:2,con:1 },          speed:30, traits:'Natural Athlete, Stone\'s Endurance, Mountain Born', bonusSummary:'+2 STR, +1 CON' },
  { name: 'Firbolg',            bonuses: { wis:2,str:1 },          speed:30, traits:'Firbolg Magic, Hidden Step, Powerful Build, Speech of Beast and Leaf', bonusSummary:'+2 WIS, +1 STR' },
  { name: 'Tortle',             bonuses: { str:2,wis:1 },          speed:30, traits:'Shell Defense, Natural Armor (AC 17), Hold Breath', bonusSummary:'+2 STR, +1 WIS' },
  { name: 'Kenku',              bonuses: { dex:2,wis:1 },          speed:30, traits:'Expert Forgery, Kenku Training, Mimicry, Ambusher', bonusSummary:'+2 DEX, +1 WIS' },
  { name: 'Lizardfolk',         bonuses: { con:2,wis:1 },          speed:30, traits:'Bite, Cunning Artisan, Hold Breath, Hungry Jaws, Natural Armor', bonusSummary:'+2 CON, +1 WIS' },
  { name: 'Goblin',             bonuses: { dex:2,con:1 },          speed:30, traits:'Darkvision, Fury of the Small, Nimble Escape',     bonusSummary:'+2 DEX, +1 CON' },
  { name: 'Bugbear',            bonuses: { str:2,dex:1 },          speed:30, traits:'Darkvision, Long-Limbed, Powerful Build, Sneaky, Surprise Attack', bonusSummary:'+2 STR, +1 DEX' },
  { name: 'Hobgoblin',          bonuses: { int:2,con:1 },          speed:30, traits:'Darkvision, Martial Training, Saving Face',        bonusSummary:'+2 INT, +1 CON' },
  { name: 'Triton',             bonuses: { str:1,con:1,cha:1 },    speed:30, traits:'Amphibious, Control Air and Water, Emissary of the Sea, Guardian of the Depths', bonusSummary:'+1 STR/CON/CHA' },
  { name: 'Githyanki',          bonuses: { str:2,int:1 },          speed:30, traits:'Decadent Mastery, Martial Prodigy, Githyanki Psionics', bonusSummary:'+2 STR, +1 INT' },
  { name: 'Githzerai',          bonuses: { wis:2,int:1 },          speed:30, traits:'Mental Discipline, Githzerai Psionics, Psychic Defense', bonusSummary:'+2 WIS, +1 INT' },
  { name: 'Shifter (Longtooth)', bonuses: { str:1,dex:1 },         speed:30, traits:'Darkvision, Shifting, Longtooth Shifting',         bonusSummary:'+1 STR, +1 DEX' },
  { name: 'Warforged',          bonuses: { str:2,con:1 },          speed:30, traits:'Constructed Resilience, Sentry\'s Rest, Integrated Protection', bonusSummary:'+2 STR, +1 CON' },
]

// ─── Starting Equipment ────────────────────────────────────────────────────────
export interface StartingItem {
  name:         string
  quantity:     number
  description?: string
}

// ─── Classes ───────────────────────────────────────────────────────────────────
export interface DnDClass {
  name:          string
  hitDie:        number
  priority:      StatKey[]
  primaryLabel:  string
  description:   string
  startingItems: StartingItem[]
}

export const CLASSES: DnDClass[] = [
  {
    name:'Barbarian', hitDie:12, priority:['str','con','dex','wis','cha','int'],
    primaryLabel:'STR, CON', description:'Fierce warrior powered by primal rage',
    startingItems:[
      { name:'Greataxe',         quantity:1, description:'1d12 slashing, heavy, two-handed' },
      { name:'Handaxe',          quantity:2, description:'1d6 slashing, light, thrown (20/60 ft)' },
      { name:'Javelin',          quantity:4, description:'1d6 piercing, thrown (30/120 ft)' },
      { name:"Explorer's Pack",  quantity:1, description:'Backpack, bedroll, mess kit, tinderbox, torches ×10, rations ×10, waterskin, rope 50 ft' },
    ],
  },
  {
    name:'Bard', hitDie:8, priority:['cha','dex','con','wis','int','str'],
    primaryLabel:'CHA, DEX', description:'Magical performer who inspires allies',
    startingItems:[
      { name:'Rapier',             quantity:1, description:'1d8 piercing, finesse' },
      { name:'Leather Armor',      quantity:1, description:'AC 11 + DEX modifier' },
      { name:'Dagger',             quantity:1, description:'1d4 piercing, finesse, light, thrown (20/60 ft)' },
      { name:'Lute',               quantity:1, description:'Musical instrument (spellcasting focus)' },
      { name:"Diplomat's Pack",    quantity:1, description:'Chest, map case ×2, fine clothes, ink, ink pen, lamp, oil ×5, paper ×5, perfume, sealing wax, soap' },
    ],
  },
  {
    name:'Cleric', hitDie:8, priority:['wis','con','str','dex','cha','int'],
    primaryLabel:'WIS, CON', description:'Divine spellcaster and healer',
    startingItems:[
      { name:'Mace',               quantity:1, description:'1d6 bludgeoning' },
      { name:'Scale Mail',         quantity:1, description:'AC 14, disadvantage on Stealth' },
      { name:'Light Crossbow',     quantity:1, description:'1d8 piercing, ammunition (80/320 ft), loading, two-handed' },
      { name:'Crossbow Bolt',      quantity:20, description:'Ammunition for light crossbow' },
      { name:'Shield',             quantity:1, description:'+2 AC' },
      { name:'Holy Symbol',        quantity:1, description:'Spellcasting focus for divine magic' },
      { name:"Priest's Pack",      quantity:1, description:'Backpack, blanket, candles ×10, tinderbox, alms box, incense ×2, censer, vestments, rations ×2, waterskin' },
    ],
  },
  {
    name:'Druid', hitDie:8, priority:['wis','con','dex','int','cha','str'],
    primaryLabel:'WIS, CON', description:'Nature spellcaster and shapeshifter',
    startingItems:[
      { name:'Scimitar',           quantity:1, description:'1d6 slashing, finesse, light' },
      { name:'Leather Armor',      quantity:1, description:'AC 11 + DEX modifier' },
      { name:'Wooden Shield',      quantity:1, description:'+2 AC (cannot be metal)' },
      { name:'Druidic Focus',      quantity:1, description:'Sprig of mistletoe or other natural focus' },
      { name:"Explorer's Pack",    quantity:1, description:'Backpack, bedroll, mess kit, tinderbox, torches ×10, rations ×10, waterskin, rope 50 ft' },
    ],
  },
  {
    name:'Fighter', hitDie:10, priority:['str','con','dex','wis','cha','int'],
    primaryLabel:'STR, CON', description:'Master of martial combat and tactics',
    startingItems:[
      { name:'Chain Mail',         quantity:1, description:'AC 16, disadvantage on Stealth, STR 13 required' },
      { name:'Longsword',          quantity:1, description:'1d8 slashing (1d10 two-handed), versatile' },
      { name:'Shield',             quantity:1, description:'+2 AC' },
      { name:'Light Crossbow',     quantity:1, description:'1d8 piercing, ammunition (80/320 ft), loading, two-handed' },
      { name:'Crossbow Bolt',      quantity:20, description:'Ammunition for light crossbow' },
      { name:"Dungeoneer's Pack",  quantity:1, description:'Backpack, crowbar, hammer, pitons ×10, torches ×10, tinderbox, rations ×10, waterskin, rope 50 ft' },
    ],
  },
  {
    name:'Monk', hitDie:8, priority:['dex','wis','con','str','cha','int'],
    primaryLabel:'DEX, WIS', description:'Martial artist harnessing ki energy',
    startingItems:[
      { name:'Shortsword',         quantity:1, description:'1d6 piercing, finesse, light' },
      { name:'Dart',               quantity:10, description:'1d4 piercing, finesse, thrown (20/60 ft)' },
      { name:"Dungeoneer's Pack",  quantity:1, description:'Backpack, crowbar, hammer, pitons ×10, torches ×10, tinderbox, rations ×10, waterskin, rope 50 ft' },
    ],
  },
  {
    name:'Paladin', hitDie:10, priority:['str','cha','con','dex','wis','int'],
    primaryLabel:'STR, CHA', description:'Holy warrior bound by a sacred oath',
    startingItems:[
      { name:'Longsword',          quantity:1, description:'1d8 slashing (1d10 two-handed), versatile' },
      { name:'Shield',             quantity:1, description:'+2 AC' },
      { name:'Javelin',            quantity:5, description:'1d6 piercing, thrown (30/120 ft)' },
      { name:'Chain Mail',         quantity:1, description:'AC 16, disadvantage on Stealth, STR 13 required' },
      { name:'Holy Symbol',        quantity:1, description:'Spellcasting focus for divine magic' },
      { name:"Priest's Pack",      quantity:1, description:'Backpack, blanket, candles ×10, tinderbox, alms box, incense ×2, censer, vestments, rations ×2, waterskin' },
    ],
  },
  {
    name:'Ranger', hitDie:10, priority:['dex','wis','con','str','int','cha'],
    primaryLabel:'DEX, WIS', description:'Skilled hunter and wilderness explorer',
    startingItems:[
      { name:'Scale Mail',         quantity:1, description:'AC 14, disadvantage on Stealth' },
      { name:'Shortsword',         quantity:2, description:'1d6 piercing, finesse, light' },
      { name:'Longbow',            quantity:1, description:'1d8 piercing, ammunition (150/600 ft), heavy, two-handed' },
      { name:'Arrow',              quantity:20, description:'Ammunition for longbow' },
      { name:"Explorer's Pack",    quantity:1, description:'Backpack, bedroll, mess kit, tinderbox, torches ×10, rations ×10, waterskin, rope 50 ft' },
    ],
  },
  {
    name:'Rogue', hitDie:8, priority:['dex','int','cha','con','wis','str'],
    primaryLabel:'DEX, INT', description:'Cunning trickster and stealthy expert',
    startingItems:[
      { name:'Rapier',             quantity:1, description:'1d8 piercing, finesse' },
      { name:'Shortbow',           quantity:1, description:'1d6 piercing, ammunition (80/320 ft), two-handed' },
      { name:'Arrow',              quantity:20, description:'Ammunition for shortbow' },
      { name:'Leather Armor',      quantity:1, description:'AC 11 + DEX modifier' },
      { name:'Dagger',             quantity:2, description:'1d4 piercing, finesse, light, thrown (20/60 ft)' },
      { name:"Thieves' Tools",     quantity:1, description:'Lockpicks and other burglary tools' },
      { name:"Burglar's Pack",     quantity:1, description:'Backpack, ball bearings ×1000, string 10 ft, bell, candles ×5, crowbar, hammer, pitons ×10, hooded lantern, oil ×2, rations ×5, tinderbox, waterskin, rope 50 ft' },
    ],
  },
  {
    name:'Sorcerer', hitDie:6, priority:['cha','con','dex','wis','int','str'],
    primaryLabel:'CHA, CON', description:'Innate magic wielder of raw arcane power',
    startingItems:[
      { name:'Light Crossbow',     quantity:1, description:'1d8 piercing, ammunition (80/320 ft), loading, two-handed' },
      { name:'Crossbow Bolt',      quantity:20, description:'Ammunition for light crossbow' },
      { name:'Dagger',             quantity:2, description:'1d4 piercing, finesse, light, thrown (20/60 ft)' },
      { name:'Component Pouch',    quantity:1, description:'Arcane spellcasting focus' },
      { name:"Dungeoneer's Pack",  quantity:1, description:'Backpack, crowbar, hammer, pitons ×10, torches ×10, tinderbox, rations ×10, waterskin, rope 50 ft' },
    ],
  },
  {
    name:'Warlock', hitDie:8, priority:['cha','con','dex','wis','int','str'],
    primaryLabel:'CHA, CON', description:'Spellcaster empowered by otherworldly patron',
    startingItems:[
      { name:'Light Crossbow',     quantity:1, description:'1d8 piercing, ammunition (80/320 ft), loading, two-handed' },
      { name:'Crossbow Bolt',      quantity:20, description:'Ammunition for light crossbow' },
      { name:'Leather Armor',      quantity:1, description:'AC 11 + DEX modifier' },
      { name:'Dagger',             quantity:2, description:'1d4 piercing, finesse, light, thrown (20/60 ft)' },
      { name:'Arcane Focus',       quantity:1, description:'Spellcasting focus (orb, rod, staff, or wand)' },
      { name:"Scholar's Pack",     quantity:1, description:'Backpack, book of lore, ink, ink pen, parchment ×10, small bag of sand, small knife' },
    ],
  },
  {
    name:'Wizard', hitDie:6, priority:['int','con','dex','wis','cha','str'],
    primaryLabel:'INT, CON', description:'Scholar of arcane arts and spellbook magic',
    startingItems:[
      { name:'Quarterstaff',       quantity:1, description:'1d6 bludgeoning (1d8 two-handed), versatile' },
      { name:'Spellbook',          quantity:1, description:'Contains 6 first-level wizard spells of your choice' },
      { name:'Component Pouch',    quantity:1, description:'Arcane spellcasting focus' },
      { name:"Scholar's Pack",     quantity:1, description:'Backpack, book of lore, ink, ink pen, parchment ×10, small bag of sand, small knife' },
    ],
  },
  {
    name:'Blood Hunter', hitDie:10, priority:['str','int','dex','con','wis','cha'],
    primaryLabel:'STR, INT', description:'Monster hunter who uses their own blood as power',
    startingItems:[
      { name:'Longsword',          quantity:1, description:'1d8 slashing (1d10 two-handed), versatile' },
      { name:'Leather Armor',      quantity:1, description:'AC 11 + DEX modifier' },
      { name:'Dagger',             quantity:2, description:'1d4 piercing, finesse, light, thrown (20/60 ft)' },
      { name:"Hunter's Mark",      quantity:1, description:'Order trinket — focuses the rite of the crimson rite' },
      { name:"Dungeoneer's Pack",  quantity:1, description:'Backpack, crowbar, hammer, pitons ×10, torches ×10, tinderbox, rations ×10, waterskin, rope 50 ft' },
    ],
  },
  {
    name:'Artificer', hitDie:8, priority:['int','con','dex','wis','cha','str'],
    primaryLabel:'INT, CON', description:'Inventor who infuses objects with magical power',
    startingItems:[
      { name:'Handaxe',            quantity:2, description:'1d6 slashing, light, thrown (20/60 ft)' },
      { name:'Light Crossbow',     quantity:1, description:'1d8 piercing, ammunition (80/320 ft), loading, two-handed' },
      { name:'Crossbow Bolt',      quantity:20, description:'Ammunition for light crossbow' },
      { name:'Scale Mail',         quantity:1, description:'AC 14, disadvantage on Stealth' },
      { name:"Thieves' Tools",     quantity:1, description:'Lockpicks and tools (also serves as artisan\'s tools)' },
      { name:"Dungeoneer's Pack",  quantity:1, description:'Backpack, crowbar, hammer, pitons ×10, torches ×10, tinderbox, rations ×10, waterskin, rope 50 ft' },
    ],
  },
]

// ─── Computation ───────────────────────────────────────────────────────────────

export function computeStats(
  className: string | undefined,
  raceName: string | undefined,
  level: number,
): D6Stats {
  const base: D6Stats = { str:10, dex:10, con:10, int:10, wis:10, cha:10 }

  // 1. Assign Standard Array by class priority
  const cls = CLASSES.find((c) => c.name === className)
  if (cls) {
    cls.priority.forEach((stat, i) => {
      base[stat] = STANDARD_ARRAY[i]
    })
  }

  // 2. Add racial bonuses
  const race = RACES.find((r) => r.name === raceName)
  if (race) {
    for (const [stat, bonus] of Object.entries(race.bonuses) as [StatKey, number][]) {
      base[stat] = Math.min(30, base[stat] + bonus)
    }
  }

  // 3. Add ASI bonuses to primary stat (+2 per ASI, capped at 20)
  if (cls && level >= 4) {
    const asiCount = getAsiCount(cls.name, level)
    const primary = cls.priority[0]
    base[primary] = Math.min(20, base[primary] + asiCount * 2)
  }

  return base
}

export function getRaceByName(name: string): Race | undefined {
  return RACES.find((r) => r.name === name)
}

export function getClassByName(name: string): DnDClass | undefined {
  return CLASSES.find((c) => c.name === name)
}
