import { describe, expect, it } from 'vitest'
import { resolveTheme } from '../apps/expo/constants/theme'
import { DESIGN_TOKENS } from '../apps/expo/constants/designTokens'
import { BRAND } from '../apps/expo/constants/brand'
import { readFileSync } from 'node:fs'

function contrast(a: string, b: string) {
  const luminance = (hex: string) => {
    const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722
  }
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + .05) / (low + .05)
}

describe('RuneChronicle branding', () => {
  for (const dark of [true, false]) {
    const mode = dark ? 'dark' : 'light'
    it(`keeps reading text and accents legible in ${mode} mode`, () => {
      const { colors } = resolveTheme('arcane', dark)
      for (const fg of ['text', 'textMuted', 'textFaint', 'goldMid', 'accent'] as const) {
        for (const bg of ['bg', 'surface', 'panel'] as const) {
          expect(contrast(colors[fg], colors[bg]), `${mode}: ${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5)
        }
      }
    })
    for (const key of Object.keys(DESIGN_TOKENS) as (keyof typeof DESIGN_TOKENS)[]) {
      it(`preserves ${key}/${mode} and resolves legible shared buttons`, () => {
        const theme = resolveTheme(key, dark)
        expect(theme.name).toBe(DESIGN_TOKENS[key].name)
        expect(theme.appTitle).toBe(BRAND.name)
        for (const variant of ['primary', 'secondary', 'gold', 'danger'] as const) {
          const button = theme.buttons[variant]
          expect(contrast(button.text, button.bg[0]), `${key}/${mode}/${variant}`).toBeGreaterThanOrEqual(4.5)
        }
      })
    }
  }
  it('exports the same original D20 and R rune as the app', () => {
    for (const asset of ['apps/expo/public/brand-mark.svg', 'apps/web/public/brand-mark.svg', 'docs/branding/mark-dark.svg']) {
      const svg = readFileSync(new URL('../' + asset, import.meta.url), 'utf8')
      expect(svg).toContain(BRAND.mark.outline)
      expect(svg).toContain(BRAND.mark.rune)
    }
  })
})
