'use client'
import { useEffect, useState } from 'react'
const key = 'runechronicle.theme.v1'
export function ThemeToggle() {
  const [dark, setDark] = useState(true)
  useEffect(() => {
    let next = !window.matchMedia('(prefers-color-scheme: light)').matches
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
      if (typeof saved?.isDarkMode === 'boolean') next = saved.isDarkMode
    } catch {}
    setDark(next)
    document.documentElement.dataset.theme = next ? 'dark' : 'light'
  }, [])
  function toggle() {
    const next = !dark
    setDark(next)
    document.documentElement.dataset.theme = next ? 'dark' : 'light'
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
      localStorage.setItem(key, JSON.stringify({ themeKey: saved?.themeKey ?? 'arcane', isDarkMode: next }))
    } catch {}
  }
  return <button type="button" onClick={toggle} className="btn-ghost px-2 py-1.5" aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`}>{dark ? '☀' : '☾'}</button>
}
