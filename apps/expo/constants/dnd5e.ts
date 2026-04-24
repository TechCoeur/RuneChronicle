/**
 * D&D 5e Core Data — Races, Classes, Standard Array computation
 */
import type { SpellSlot } from '@runechronicle/types'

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

export interface DefaultAction {
  name: string
  desc: string
  minLevel?: number
}

export interface StarterSpell {
  name: string
  level: number
  school?: string
  description?: string
  is_prepared?: boolean
  is_known?: boolean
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

interface ClassSkillChoices {
  choose: number
  options: string[]
}

interface ClassDefaults {
  saveProficiencies: StatKey[]
  skillChoices: ClassSkillChoices
  spellcasting: 'none' | 'full' | 'half' | 'warlock'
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

const CLASS_DEFAULTS: Record<string, ClassDefaults> = {
  barbarian: { saveProficiencies: ['str', 'con'], skillChoices: { choose: 2, options: ['Animal Handling', 'Athletics', 'Intimidation', 'Nature', 'Perception', 'Survival'] }, spellcasting: 'none' },
  bard:      { saveProficiencies: ['dex', 'cha'], skillChoices: { choose: 3, options: ['Acrobatics', 'Animal Handling', 'Arcana', 'Athletics', 'Deception', 'History', 'Insight', 'Intimidation', 'Investigation', 'Medicine', 'Nature', 'Perception', 'Performance', 'Persuasion', 'Religion', 'Sleight of Hand', 'Stealth', 'Survival'] }, spellcasting: 'full' },
  cleric:    { saveProficiencies: ['wis', 'cha'], skillChoices: { choose: 2, options: ['History', 'Insight', 'Medicine', 'Persuasion', 'Religion'] }, spellcasting: 'full' },
  druid:     { saveProficiencies: ['int', 'wis'], skillChoices: { choose: 2, options: ['Arcana', 'Animal Handling', 'Insight', 'Medicine', 'Nature', 'Perception', 'Religion', 'Survival'] }, spellcasting: 'full' },
  fighter:   { saveProficiencies: ['str', 'con'], skillChoices: { choose: 2, options: ['Acrobatics', 'Animal Handling', 'Athletics', 'History', 'Insight', 'Intimidation', 'Perception', 'Survival'] }, spellcasting: 'none' },
  monk:      { saveProficiencies: ['str', 'dex'], skillChoices: { choose: 2, options: ['Acrobatics', 'Athletics', 'History', 'Insight', 'Religion', 'Stealth'] }, spellcasting: 'none' },
  paladin:   { saveProficiencies: ['wis', 'cha'], skillChoices: { choose: 2, options: ['Athletics', 'Insight', 'Intimidation', 'Medicine', 'Persuasion', 'Religion'] }, spellcasting: 'half' },
  ranger:    { saveProficiencies: ['str', 'dex'], skillChoices: { choose: 3, options: ['Animal Handling', 'Athletics', 'Insight', 'Investigation', 'Nature', 'Perception', 'Stealth', 'Survival'] }, spellcasting: 'half' },
  rogue:     { saveProficiencies: ['dex', 'int'], skillChoices: { choose: 4, options: ['Acrobatics', 'Athletics', 'Deception', 'Insight', 'Intimidation', 'Investigation', 'Perception', 'Performance', 'Persuasion', 'Sleight of Hand', 'Stealth'] }, spellcasting: 'none' },
  sorcerer:  { saveProficiencies: ['con', 'cha'], skillChoices: { choose: 2, options: ['Arcana', 'Deception', 'Insight', 'Intimidation', 'Persuasion', 'Religion'] }, spellcasting: 'full' },
  warlock:   { saveProficiencies: ['wis', 'cha'], skillChoices: { choose: 2, options: ['Arcana', 'Deception', 'History', 'Intimidation', 'Investigation', 'Nature', 'Religion'] }, spellcasting: 'warlock' },
  wizard:    { saveProficiencies: ['int', 'wis'], skillChoices: { choose: 2, options: ['Arcana', 'History', 'Insight', 'Investigation', 'Medicine', 'Religion'] }, spellcasting: 'full' },
  artificer: { saveProficiencies: ['con', 'int'], skillChoices: { choose: 2, options: ['Arcana', 'History', 'Investigation', 'Medicine', 'Nature', 'Perception', 'Sleight of Hand'] }, spellcasting: 'half' },
  'blood hunter': { saveProficiencies: ['str', 'dex'], skillChoices: { choose: 3, options: ['Acrobatics', 'Arcana', 'Athletics', 'History', 'Insight', 'Investigation', 'Religion', 'Survival'] }, spellcasting: 'none' },
}

const RACE_SKILL_PROFICIENCIES: Record<string, string[]> = {
  'high elf': ['Perception'],
  'wood elf': ['Perception'],
  'dark elf (drow)': ['Perception'],
  'half-elf': ['Persuasion', 'Insight'],
  'half-orc': ['Intimidation'],
  tabaxi: ['Perception', 'Stealth'],
  kenku: ['Stealth', 'Sleight of Hand'],
  goliath: ['Athletics'],
}

const RACE_STARTING_ITEMS: Record<string, StartingItem[]> = {
  'dragonborn': [{ name: 'Traveler Clothes', quantity: 1, description: 'Sturdy garments fitted for your draconic build' }],
  tabaxi: [{ name: 'Climbing Claws Wraps', quantity: 1, description: 'Wrist wraps used to protect your claws while climbing' }],
  tortle: [{ name: 'Shell Repair Kit', quantity: 1, description: 'Basic polish and resin for shell maintenance' }],
}

const CLASS_ACTIONS: Record<string, DefaultAction[]> = {
  barbarian: [
    { name: 'Rage', desc: 'Bonus action: enter rage for damage bonus and resistance.' },
    { name: 'Reckless Attack', desc: 'Gain advantage on STR attacks; attacks against you gain advantage until your next turn.', minLevel: 2 },
  ],
  bard: [{ name: 'Bardic Inspiration', desc: 'Bonus action: grant an ally an inspiration die.' }],
  cleric: [{ name: 'Turn Undead', desc: 'Present holy symbol to force undead to flee.', minLevel: 2 }],
  druid: [{ name: 'Wild Shape', desc: 'Transform into a beast form.', minLevel: 2 }],
  fighter: [
    { name: 'Second Wind', desc: 'Bonus action: regain 1d10 + fighter level HP.' },
    { name: 'Action Surge', desc: 'Take one additional action on your turn.', minLevel: 2 },
  ],
  monk: [
    { name: 'Martial Arts', desc: 'Use DEX for monk weapons/unarmed strikes and make bonus unarmed attack.' },
    { name: 'Flurry of Blows', desc: 'Spend 1 ki to make two unarmed strikes as a bonus action.', minLevel: 2 },
    { name: 'Patient Defense', desc: 'Spend 1 ki to take the Dodge action as a bonus action.', minLevel: 2 },
    { name: 'Step of the Wind', desc: 'Spend 1 ki to Dash/Disengage as a bonus action.', minLevel: 2 },
  ],
  paladin: [
    { name: 'Lay on Hands', desc: 'Action: heal a creature from your healing pool.' },
    { name: 'Divine Smite', desc: 'Spend a spell slot on hit to deal radiant damage.', minLevel: 2 },
  ],
  ranger: [{ name: 'Favored Enemy', desc: 'Gain bonuses when tracking and recalling lore about favored foes.' }],
  rogue: [
    { name: 'Sneak Attack', desc: 'Once per turn, deal extra damage when conditions are met.' },
    { name: 'Cunning Action', desc: 'Bonus action: Dash, Disengage, or Hide.', minLevel: 2 },
  ],
  sorcerer: [{ name: 'Font of Magic', desc: 'Convert sorcery points and spell slots.', minLevel: 2 }],
  warlock: [{ name: 'Eldritch Invocations', desc: 'Gain mystical invocations that modify your abilities.', minLevel: 2 }],
  wizard: [{ name: 'Arcane Recovery', desc: 'Recover expended spell slots on a short rest once per day.' }],
  artificer: [
    { name: 'Magical Tinkering', desc: 'Imbue tiny objects with minor magical effects.' },
    { name: 'Infuse Item', desc: 'Imbue nonmagical items with artificer infusions.', minLevel: 2 },
  ],
  'blood hunter': [{ name: 'Crimson Rite', desc: 'Imbue your weapon with elemental rite damage.', minLevel: 2 }],
}

const RACE_ACTIONS: Record<string, DefaultAction[]> = {
  dragonborn: [{ name: 'Breath Weapon', desc: 'Exhale destructive energy in a cone or line.' }],
  'dark elf (drow)': [{ name: 'Drow Magic', desc: 'Innate spellcasting from drow ancestry.' }],
  aasimar: [{ name: 'Healing Hands', desc: 'Action: restore hit points equal to your level once per long rest.' }],
  tabaxi: [{ name: 'Feline Agility', desc: 'Double your speed for a turn until you move 0 feet on one of your turns.' }],
  goblin: [{ name: 'Nimble Escape', desc: 'Bonus action: Disengage or Hide each turn.' }],
  tortle: [{ name: 'Shell Defense', desc: 'Action: retreat into your shell for defensive bonuses.' }],
  lizardfolk: [{ name: 'Hungry Jaws', desc: 'Bonus action bite attack with temporary hit points on hit.' }],
  goliath: [{ name: "Stone's Endurance", desc: 'Reaction: reduce damage taken by 1d12 + CON modifier.' }],
  firbolg: [{ name: 'Hidden Step', desc: 'Bonus action: turn invisible briefly.' }],
}

const CLASS_STARTER_SPELLS: Record<string, StarterSpell[]> = {
  bard: [
    { name: 'Vicious Mockery', level: 0, school: 'Enchantment', is_known: true, is_prepared: true },
    { name: 'Prestidigitation', level: 0, school: 'Transmutation', is_known: true, is_prepared: true },
    { name: 'Healing Word', level: 1, school: 'Evocation', is_known: true, is_prepared: true },
    { name: 'Dissonant Whispers', level: 1, school: 'Enchantment', is_known: true, is_prepared: true },
  ],
  cleric: [
    { name: 'Sacred Flame', level: 0, school: 'Evocation', is_known: true, is_prepared: true },
    { name: 'Thaumaturgy', level: 0, school: 'Transmutation', is_known: true, is_prepared: true },
    { name: 'Guiding Bolt', level: 1, school: 'Evocation', is_known: true, is_prepared: true },
    { name: 'Bless', level: 1, school: 'Enchantment', is_known: true, is_prepared: true },
  ],
  druid: [
    { name: 'Guidance', level: 0, school: 'Divination', is_known: true, is_prepared: true },
    { name: 'Produce Flame', level: 0, school: 'Conjuration', is_known: true, is_prepared: true },
    { name: 'Cure Wounds', level: 1, school: 'Evocation', is_known: true, is_prepared: true },
    { name: "Entangle", level: 1, school: 'Conjuration', is_known: true, is_prepared: true },
  ],
  sorcerer: [
    { name: 'Fire Bolt', level: 0, school: 'Evocation', is_known: true, is_prepared: true },
    { name: 'Ray of Frost', level: 0, school: 'Evocation', is_known: true, is_prepared: true },
    { name: 'Magic Missile', level: 1, school: 'Evocation', is_known: true, is_prepared: true },
    { name: 'Shield', level: 1, school: 'Abjuration', is_known: true, is_prepared: true },
  ],
  warlock: [
    { name: 'Eldritch Blast', level: 0, school: 'Evocation', is_known: true, is_prepared: true },
    { name: 'Mage Hand', level: 0, school: 'Conjuration', is_known: true, is_prepared: true },
    { name: 'Hex', level: 1, school: 'Enchantment', is_known: true, is_prepared: true },
    { name: 'Armor of Agathys', level: 1, school: 'Abjuration', is_known: true, is_prepared: true },
  ],
  wizard: [
    { name: 'Fire Bolt', level: 0, school: 'Evocation', is_known: true, is_prepared: true },
    { name: 'Mage Hand', level: 0, school: 'Conjuration', is_known: true, is_prepared: true },
    { name: 'Magic Missile', level: 1, school: 'Evocation', is_known: true, is_prepared: true },
    { name: 'Shield', level: 1, school: 'Abjuration', is_known: true, is_prepared: true },
    { name: 'Detect Magic', level: 1, school: 'Divination', is_known: true, is_prepared: false },
    { name: 'Sleep', level: 1, school: 'Enchantment', is_known: true, is_prepared: false },
  ],
  paladin: [
    { name: 'Bless', level: 1, school: 'Enchantment', is_known: true, is_prepared: true },
    { name: 'Shield of Faith', level: 1, school: 'Abjuration', is_known: true, is_prepared: true },
  ],
  ranger: [
    { name: "Hunter's Mark", level: 1, school: 'Divination', is_known: true, is_prepared: true },
    { name: 'Cure Wounds', level: 1, school: 'Evocation', is_known: true, is_prepared: true },
  ],
  artificer: [
    { name: 'Mending', level: 0, school: 'Transmutation', is_known: true, is_prepared: true },
    { name: 'Fire Bolt', level: 0, school: 'Evocation', is_known: true, is_prepared: true },
    { name: 'Cure Wounds', level: 1, school: 'Evocation', is_known: true, is_prepared: true },
    { name: 'Faerie Fire', level: 1, school: 'Evocation', is_known: true, is_prepared: true },
  ],
}

const FULL_CASTER_SLOTS: number[][] = [
  [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 3, 2, 2, 1, 1],
]

const HALF_CASTER_SLOTS: number[][] = [
  [], [2], [3], [3], [4, 2], [4, 2], [4, 3], [4, 3], [4, 3, 2], [4, 3, 2],
  [4, 3, 3], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 2],
  [4, 3, 3, 3, 1], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2],
]

const WARLOCK_SLOTS: number[][] = [
  [1], [2], [0, 2], [0, 2], [0, 0, 2], [0, 0, 2], [0, 0, 0, 2], [0, 0, 0, 2], [0, 0, 0, 0, 2], [0, 0, 0, 0, 2],
  [0, 0, 0, 0, 3], [0, 0, 0, 0, 3], [0, 0, 0, 0, 3], [0, 0, 0, 0, 3], [0, 0, 0, 0, 3], [0, 0, 0, 0, 3],
  [0, 0, 0, 0, 4], [0, 0, 0, 0, 4], [0, 0, 0, 0, 4], [0, 0, 0, 0, 4],
]

function normalizeClassName(className: string | undefined): string {
  return (className ?? '').trim().toLowerCase()
}

function normalizeRaceName(raceName: string | undefined): string {
  return (raceName ?? '').trim().toLowerCase()
}

function toSpellSlots(levelConfig: number[]): SpellSlot[] {
  return levelConfig
    .map((max, i) => ({ level: i + 1, max, used: 0 }))
    .filter((slot) => slot.max > 0)
}

export function getClassSaveProficiencies(className: string | undefined): StatKey[] {
  const defaults = CLASS_DEFAULTS[normalizeClassName(className)]
  return defaults?.saveProficiencies ?? []
}

export function getClassSkillChoices(className: string | undefined): ClassSkillChoices {
  const defaults = CLASS_DEFAULTS[normalizeClassName(className)]
  return defaults?.skillChoices ?? { choose: 0, options: [] }
}

export function getInitialSkillProficiencies(className: string | undefined): string[] {
  const { choose, options } = getClassSkillChoices(className)
  return options.slice(0, choose)
}

export function getRaceSkillProficiencies(raceName: string | undefined): string[] {
  return RACE_SKILL_PROFICIENCIES[normalizeRaceName(raceName)] ?? []
}

export function getRaceStartingItems(raceName: string | undefined): StartingItem[] {
  return RACE_STARTING_ITEMS[normalizeRaceName(raceName)] ?? []
}

export function getStartingItemsForClassAndRace(
  className: string | undefined,
  raceName: string | undefined,
): StartingItem[] {
  const cls = getClassByName(className ?? '')
  const merged: StartingItem[] = []
  const seen = new Set<string>()
  const allItems = [...(cls?.startingItems ?? []), ...getRaceStartingItems(raceName)]

  for (const item of allItems) {
    const key = item.name.trim().toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    merged.push(item)
  }

  return merged
}

export function getDefaultSpellSlots(className: string | undefined, level: number): SpellSlot[] {
  const defaults = CLASS_DEFAULTS[normalizeClassName(className)]
  if (!defaults || defaults.spellcasting === 'none') return []

  const normalizedLevel = Math.max(1, Math.min(20, level))
  const idx = normalizedLevel - 1

  if (defaults.spellcasting === 'full') return toSpellSlots(FULL_CASTER_SLOTS[idx] ?? [])
  if (defaults.spellcasting === 'half') return toSpellSlots(HALF_CASTER_SLOTS[idx] ?? [])
  return toSpellSlots(WARLOCK_SLOTS[idx] ?? [])
}

export function getDefaultStarterSpells(
  className: string | undefined,
  level: number,
): StarterSpell[] {
  const key = normalizeClassName(className)
  const defaults = CLASS_DEFAULTS[key]
  if (!defaults || defaults.spellcasting === 'none') return []

  const safeLevel = Math.max(1, Math.min(20, level))
  if (defaults.spellcasting === 'half' && key !== 'artificer' && safeLevel < 2) return []
  return CLASS_STARTER_SPELLS[key] ?? []
}

export function getDefaultActions(
  className: string | undefined,
  raceName: string | undefined,
  level: number,
): DefaultAction[] {
  const safeLevel = Math.max(1, Math.min(20, level))
  const classActions = (CLASS_ACTIONS[normalizeClassName(className)] ?? []).filter((a) => !a.minLevel || a.minLevel <= safeLevel)
  const raceActions = (RACE_ACTIONS[normalizeRaceName(raceName)] ?? []).filter((a) => !a.minLevel || a.minLevel <= safeLevel)
  return [...classActions, ...raceActions]
}

export function getSuggestedMaxHp(
  className: string | undefined,
  level: number,
  conScore: number,
): number | null {
  const cls = getClassByName(className ?? '')
  if (!cls) return null
  const safeLevel = Math.max(1, Math.min(20, level))
  const conMod = Math.floor((conScore - 10) / 2)
  const avgHitDie = Math.floor(cls.hitDie / 2) + 1
  const hp = cls.hitDie + conMod + (safeLevel - 1) * (avgHitDie + conMod)
  return Math.max(safeLevel, hp)
}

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
  const key = name.trim().toLowerCase()
  return RACES.find((r) => r.name.toLowerCase() === key)
}

export function getClassByName(name: string): DnDClass | undefined {
  const key = name.trim().toLowerCase()
  return CLASSES.find((c) => c.name.toLowerCase() === key)
}
