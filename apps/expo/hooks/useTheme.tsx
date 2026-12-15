import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { getProfile, onAuthStateChange, supabase, updateProfile } from '@runechronicle/api'
import { DESIGN_TOKENS } from '@/constants/designTokens'

import { resolveTheme, type ThemeKey, type Theme } from '@/constants/theme'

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
