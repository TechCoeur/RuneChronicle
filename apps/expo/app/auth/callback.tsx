import { useEffect, useState } from 'react'
import { View, Text, ActivityIndicator, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'
import { AppLogo } from '@/components/AppLogo'
import { AppButton } from '@/components/AppButton'
import { useTheme } from '@/hooks/useTheme'
import { supabase } from '@runechronicle/api'

export default function AuthCallback() {
  const { theme } = useTheme()
  const c = theme.colors
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    let code: string | null = null
    let accessToken: string | null = null
    let refreshToken: string | null = null
    let errorDesc: string | null = null

    try {
      const params = new URLSearchParams(new URL(window.location.href).search)
      code = params.get('code')
      errorDesc = params.get('error_description')

      // Implicit flow: Supabase puts tokens in the hash fragment (#access_token=…)
      const hashParams = new URLSearchParams(window.location.hash.substring(1))
      accessToken = hashParams.get('access_token')
      refreshToken = hashParams.get('refresh_token')
      if (!errorDesc) errorDesc = hashParams.get('error_description')
    } catch {
      setError('Invalid callback URL.')
      return
    }

    if (errorDesc) {
      setError(errorDesc)
      return
    }

    if (code) {
      // PKCE flow
      supabase.auth.exchangeCodeForSession(code).then(({ error: err }) => {
        if (err) {
          // PKCE verifier missing = link opened in a different browser than
          // where the magic link was requested.
          if (err.message.toLowerCase().includes('verifier') || err.message.toLowerCase().includes('pkce')) {
            setError(
              'This link must be opened in the same browser where you requested it.\n\nPlease go back and try again.'
            )
          } else {
            setError(err.message)
          }
        }
        // On success: onAuthStateChange fires SIGNED_IN → root layout
        // auth guard detects the session and navigates to /(app)/campaigns.
      })
    } else if (accessToken && refreshToken) {
      // Implicit flow: tokens arrived in the URL hash instead of a ?code= param
      supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken }).then(({ error: err }) => {
        if (err) setError(err.message)
        // On success: same onAuthStateChange path as the PKCE branch.
      })
    } else {
      setError(
        'The sign-in link has expired or was already used.\n\nPlease go back and request a new one.'
      )
    }
  }, [])

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', gap: 24, padding: 32 }}>
      <AppLogo size={80} />
      {error ? (
        <>
          <Text style={{ color: c.danger, fontSize: 16, textAlign: 'center', maxWidth: 440 }}>{error}</Text>
          <AppButton label="Back to Sign In" variant="secondary" onPress={() => router.replace('/(auth)/sign-in')} />
        </>
      ) : (
        <>
          <ActivityIndicator color={c.goldMid} size="large" />
          <Text style={{ color: c.textMuted, fontSize: 16 }}>Signing you in…</Text>
        </>
      )}
    </View>
  )
}
