import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { getProfile, onAuthStateChange, supabase, updateProfile } from '@runechronicle/api'
import { DESIGN_TOKENS } from '@/constants/designTokens'

type ThemeKey = keyof typeof DESIGN_TOKENS
type Theme = typeof DESIGN_TOKENS[ThemeKey]
type ThemeColors = Theme['colors']
type ThemeGradients = Theme['gradients']

interface ThemeContextValue {
  theme: Theme
  themeKey: ThemeKey
  isDarkMode: boolean
  setThemeKey: (key: ThemeKey) => void
  setDarkMode: (value: boolean) => void
  toggleDarkMode: () => void
  THEMES: typeof DESIGN_TOKENS
}

const ThemeContext = createContext<ThemeContextValue | null>(null)
const DEFAULT_THEME_KEY: ThemeKey = 'arcane'
const DEFAULT_DARK_MODE = true
const WEB_THEME_STORAGE_KEY = 'runechronicle.theme.v1'

const LIGHT_BASE: Partial<ThemeColors> = {
  bg: '#ffffff',
  bgDeep: '#ffffff',
  surface: '#ffffff',
  panel: '#fafafa',
  panelAlt: '#f3f4f6',
  overlay: 'rgba(255,255,255,0.92)',
  text: '#111827',
  textMuted: '#374151',
  textFaint: '#6b7280',
  textInverse: '#ffffff',
}

const MODE_COLOR_OVERRIDES: Record<ThemeKey, { dark: Partial<ThemeColors>; light: Partial<ThemeColors> }> = {
  parchment: {
    dark: {
      bg: '#1b140d',
      bgDeep: '#130d07',
      surface: '#241a10',
      panel: '#2c2014',
      panelAlt: '#322617',
      border: '#6b4f1e',
      primary: '#b9872f',
      accent: '#e1bf73',
      text: '#f4e9cf',
      textMuted: '#d7c59c',
      textFaint: '#9f8b63',
    },
    light: {
      ...LIGHT_BASE,
      border: '#d6c2a0',
      borderHover: '#b78b42',
      primary: '#7a4f16',
      accent: '#a06a1f',
      gem: '#5c390b',
      goldMid: '#a06a1f',
    },
  },
  arcane: {
    dark: {
      bg: '#090613',
      bgDeep: '#05030d',
      surface: '#15112b',
      panel: '#1c1538',
      panelAlt: '#261c49',
      border: '#3a2a70',
      primary: '#6b3bd6',
      accent: '#b18cff',
      text: '#efe8fb',
      textMuted: '#c7b8e7',
      textFaint: '#7d6ba3',
    },
    light: {
      ...LIGHT_BASE,
      border: '#d8d1ea',
      borderHover: '#7d5bc8',
      primary: '#5b3aa0',
      accent: '#7d5bc8',
      gem: '#432f75',
      goldMid: '#8d6c2f',
    },
  },
  gothic: {
    dark: {
      bg: '#150c0f',
      bgDeep: '#0e0709',
      surface: '#1d1014',
      panel: '#25141a',
      panelAlt: '#2d1720',
      border: '#5a2b36',
      primary: '#8a3b4a',
      accent: '#d9a8b3',
      text: '#f7ecef',
      textMuted: '#dfc2c8',
      textFaint: '#9f7b84',
    },
    light: {
      ...LIGHT_BASE,
      border: '#e3c8cf',
      borderHover: '#9b5d69',
      primary: '#7a4852',
      accent: '#9b5d69',
      gem: '#5b333b',
      goldMid: '#8c6c31',
    },
  },
  heroic: {
    dark: {
      bg: '#070f21',
      bgDeep: '#040a16',
      surface: '#101d39',
      panel: '#152448',
      panelAlt: '#1a2d55',
      border: '#274777',
      primary: '#3d6bd6',
      accent: '#9ec2ff',
      text: '#edf4ff',
      textMuted: '#c9d9f5',
      textFaint: '#8ca4cd',
    },
    light: {
      ...LIGHT_BASE,
      border: '#cbd9ee',
      borderHover: '#4b79c2',
      primary: '#1f4b8f',
      accent: '#3b6db6',
      gem: '#1f3f73',
      goldMid: '#8d6c2f',
    },
  },
}

const MODE_GRADIENT_OVERRIDES: Record<ThemeKey, { dark: Partial<ThemeGradients>; light: Partial<ThemeGradients> }> = {
  parchment: {
    dark: {
      bgRadial1: '#3a2a15',
      bgRadial2: '#25190d',
      bgBase: '#1b140d',
      panelFill: ['#2c2014', '#1f160e'],
    },
    light: {
      bgRadial1: '#ffffff',
      bgRadial2: '#f7f4ee',
      bgBase: '#ffffff',
      panelFill: ['#ffffff', '#f8f5ef'],
    },
  },
  arcane: {
    dark: {
      bgRadial1: '#2c1a58',
      bgRadial2: '#1a1038',
      bgBase: '#090613',
      panelFill: ['#1c1538', '#120d25'],
    },
    light: {
      bgRadial1: '#ffffff',
      bgRadial2: '#f6f3fc',
      bgBase: '#ffffff',
      panelFill: ['#ffffff', '#f6f2fc'],
    },
  },
  gothic: {
    dark: {
      bgRadial1: '#341820',
      bgRadial2: '#221017',
      bgBase: '#150c0f',
      panelFill: ['#25141a', '#180d12'],
    },
    light: {
      bgRadial1: '#ffffff',
      bgRadial2: '#faf5f6',
      bgBase: '#ffffff',
      panelFill: ['#ffffff', '#faf5f6'],
    },
  },
  heroic: {
    dark: {
      bgRadial1: '#133164',
      bgRadial2: '#0d1f3f',
      bgBase: '#070f21',
      panelFill: ['#152448', '#0f1a34'],
    },
    light: {
      bgRadial1: '#ffffff',
      bgRadial2: '#f3f7fc',
      bgBase: '#ffffff',
      panelFill: ['#ffffff', '#f3f7fc'],
    },
  },
}

function resolveTheme(themeKey: ThemeKey, isDarkMode: boolean): Theme {
  const base = DESIGN_TOKENS[themeKey]
  const modeKey = isDarkMode ? 'dark' : 'light'
  return {
    ...base,
    colors: {
      ...base.colors,
      ...MODE_COLOR_OVERRIDES[themeKey][modeKey],
    },
    gradients: {
      ...base.gradients,
      ...MODE_GRADIENT_OVERRIDES[themeKey][modeKey],
    },
  }
}

function isThemeKey(value: unknown): value is ThemeKey {
  return typeof value === 'string' && value in DESIGN_TOKENS
}

function makeSignature(themeKey: ThemeKey, isDarkMode: boolean) {
  return `${themeKey}:${isDarkMode ? 'dark' : 'light'}`
}

function readWebThemePreference():
  | { themeKey: ThemeKey; isDarkMode: boolean }
  | null {
  if (typeof window === 'undefined' || !window.localStorage) return null
  try {
    const raw = window.localStorage.getItem(WEB_THEME_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { themeKey?: unknown; isDarkMode?: unknown }
    if (!isThemeKey(parsed.themeKey) || typeof parsed.isDarkMode !== 'boolean') return null
    return { themeKey: parsed.themeKey, isDarkMode: parsed.isDarkMode }
  } catch {
    return null
  }
}

function writeWebThemePreference(themeKey: ThemeKey, isDarkMode: boolean) {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(WEB_THEME_STORAGE_KEY, JSON.stringify({ themeKey, isDarkMode }))
  } catch {
    // Ignore storage failures (private mode, quota, etc.)
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const webTheme = readWebThemePreference()
  const [themeKey, setThemeKey] = useState<ThemeKey>(webTheme?.themeKey ?? DEFAULT_THEME_KEY)
  const [isDarkMode, setDarkMode] = useState(webTheme?.isDarkMode ?? DEFAULT_DARK_MODE)
  const [profileUserId, setProfileUserId] = useState<string | null>(null)
  const [profileReady, setProfileReady] = useState(false)
  const persistedPreferenceRef = useRef<string | null>(null)
  const theme = resolveTheme(themeKey, isDarkMode)
  const toggleDarkMode = () => setDarkMode((prev) => !prev)

  useEffect(() => {
    let isCancelled = false

    async function syncFromProfile(userId: string) {
      const profile = await getProfile(userId).catch(() => null)
      if (isCancelled) return

      const nextThemeKey = isThemeKey(profile?.theme_key)
        ? profile.theme_key
        : (readWebThemePreference()?.themeKey ?? DEFAULT_THEME_KEY)
      const nextDarkMode = typeof profile?.dark_mode === 'boolean'
        ? profile.dark_mode
        : (readWebThemePreference()?.isDarkMode ?? DEFAULT_DARK_MODE)

      setThemeKey(nextThemeKey)
      setDarkMode(nextDarkMode)
      setProfileUserId(userId)
      setProfileReady(true)
      persistedPreferenceRef.current = makeSignature(nextThemeKey, nextDarkMode)
    }

    supabase.auth.getSession().then(({ data }) => {
      if (isCancelled) return
      const userId = data.session?.user?.id
      if (!userId) {
        setProfileUserId(null)
        setProfileReady(true)
        persistedPreferenceRef.current = null
        return
      }
      syncFromProfile(userId).catch((err) => {
        console.error('Failed to hydrate theme preferences:', err)
        if (!isCancelled) {
          setProfileUserId(userId)
          setProfileReady(true)
        }
      })
    })

    const { data: { subscription } } = onAuthStateChange(async (_event, newSession) => {
      const userId = newSession?.user?.id
      if (!userId) {
        if (isCancelled) return
        setProfileUserId(null)
        setProfileReady(true)
        persistedPreferenceRef.current = null
        return
      }
      try {
        await syncFromProfile(userId)
      } catch (err) {
        console.error('Failed to refresh theme preferences:', err)
        if (!isCancelled) {
          setProfileUserId(userId)
          setProfileReady(true)
        }
      }
    })

    return () => {
      isCancelled = true
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    writeWebThemePreference(themeKey, isDarkMode)
  }, [themeKey, isDarkMode])

  useEffect(() => {
    if (!profileReady || !profileUserId) return
    const currentSignature = makeSignature(themeKey, isDarkMode)
    if (persistedPreferenceRef.current === currentSignature) return

    persistedPreferenceRef.current = currentSignature
    updateProfile(profileUserId, { theme_key: themeKey, dark_mode: isDarkMode }).catch((err) => {
      console.error('Failed to persist theme preferences:', err)
      persistedPreferenceRef.current = null
    })
  }, [themeKey, isDarkMode, profileReady, profileUserId])

  return (
    <ThemeContext.Provider value={{ theme, themeKey, isDarkMode, setThemeKey, setDarkMode, toggleDarkMode, THEMES: DESIGN_TOKENS }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}
