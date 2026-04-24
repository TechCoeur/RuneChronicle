/**
 * Dice rolling engine — supports formulas like:
 *   d20  · 2d6  · d20+5  · 2d6+3  · 4d8-2
 */

export interface DiceResult {
  formula:  string
  label:    string
  rolls:    number[]
  sides:    number
  count:    number
  modifier: number
  rawSum:   number   // sum of dice before modifier
  total:    number   // rawSum + modifier
  isCrit:   boolean  // single d20 natural 20
  isFumble: boolean  // single d20 natural 1
}

const FORMULA_RE = /^(\d*)d(\d+)([+-]\d+)?$/i

export function rollDice(formula: string, label = formula): DiceResult | null {
  const clean = formula.replace(/\s/g, '')
  const match = clean.match(FORMULA_RE)
  if (!match) return null

  const count    = parseInt(match[1] || '1', 10)
  const sides    = parseInt(match[2],        10)
  const modifier = parseInt(match[3] || '0', 10)

  const rolls  = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1)
  const rawSum = rolls.reduce((a, b) => a + b, 0)
  const total  = rawSum + modifier

  const isSingleD20 = count === 1 && sides === 20

  return {
    formula,
    label,
    rolls,
    sides,
    count,
    modifier,
    rawSum,
    total,
    isCrit:   isSingleD20 && rolls[0] === 20,
    isFumble: isSingleD20 && rolls[0] === 1,
  }
}

/** Format a DiceResult into a human-readable log line */
export function formatRollEntry(result: DiceResult): string {
  const modStr =
    result.modifier > 0 ? ` +${result.modifier}` :
    result.modifier < 0 ? ` ${result.modifier}` : ''

  const rollStr = result.rolls.length === 1
    ? `${result.rolls[0]}`
    : `[${result.rolls.join(', ')}]`

  const tag = result.isCrit ? ' ✦ CRIT' : result.isFumble ? ' 💀 FUMBLE' : ''

  return `${result.label}: ${rollStr}${modStr} = ${result.total}${tag}`
}

/** Build a d20+modifier formula string from a signed number */
export function d20Formula(modifier: number): string {
  if (modifier === 0) return 'd20'
  return modifier > 0 ? `d20+${modifier}` : `d20${modifier}`
}
