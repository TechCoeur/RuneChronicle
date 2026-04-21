import React, { createContext, useContext, useState } from 'react'
import { DESIGN_TOKENS } from '@/constants/designTokens'

type ThemeKey = keyof typeof DESIGN_TOKENS
type Theme = typeof DESIGN_TOKENS[ThemeKey]

interface ThemeContextValue {
  theme: Theme
  themeKey: ThemeKey
  setThemeKey: (key: ThemeKey) => void
  THEMES: typeof DESIGN_TOKENS
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeKey, setThemeKey] = useState<ThemeKey>('arcane')
  const theme = DESIGN_TOKENS[themeKey]

  return (
    <ThemeContext.Provider value={{ theme, themeKey, setThemeKey, THEMES: DESIGN_TOKENS }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}
