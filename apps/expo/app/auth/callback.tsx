import { useEffect, useState } from 'react'
import { View, Text, ActivityIndicator } from 'react-native'
import { supabase } from '@runechronicle/api'

/**
 * Auth callback for Supabase PKCE magic-link flow.
 *
 * This page ONLY exchanges the ?code= for a session.
 * All navigation is handled by the root layout's auth guard,
 * which reacts to the session change triggered by exchangeCodeForSession.
 */
export default function AuthCallback() {
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Clear any stale auth lock state from previous sessions before
    // attempting the code exchange — prevents "lock broken" errors.
    if (typeof window !== 'undefined') {
      Object.keys(localStorage)
        .filter((k) => k.startsWith('sb-'))
        .forEach((k) => localStorage.removeItem(k))
    }

    const url = typeof window !== 'undefined' ? window.location.href : ''
    let code: string | null = null
    let errorDesc: string | null = null

    try {
      const params = new URLSearchParams(new URL(url).search)
      code = params.get('code')
      errorDesc = params.get('error_description')
    } catch {
      setError('Invalid callback URL')
      return
    }

    if (errorDesc) {
      console.error('[AuthCallback] Supabase error:', errorDesc)
      setError(errorDesc)
      return
    }

    if (!code) {
      console.warn('[AuthCallback] No code in URL')
      setError('No authentication code found.')
      return
    }

    supabase.auth.exchangeCodeForSession(code).then(({ error: err }) => {
      if (err) {
        console.error('[AuthCallback] exchangeCodeForSession:', err.message)
        setError(err.message)
      }
      // On success: onAuthStateChange fires SIGNED_IN → root layout
      // auth guard detects session and navigates to /(app)/campaigns.
    })
  }, [])

  return (
    <View className="flex-1 bg-ink items-center justify-center gap-4">
      {error ? (
        <Text className="text-red-400 text-base text-center px-8">{error}</Text>
      ) : (
        <>
          <ActivityIndicator color="#c9a84c" size="large" />
          <Text className="text-parchment/60 text-base">Signing you in…</Text>
        </>
      )}
    </View>
  )
}
