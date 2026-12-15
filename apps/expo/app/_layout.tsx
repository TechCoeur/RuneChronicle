import 'react-native-url-polyfill/auto'
import '../global.css'
import { useEffect, useState } from 'react'
import { Platform, View, ActivityIndicator } from 'react-native'
import { Stack, useRouter, useSegments } from 'expo-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import * as SplashScreen from 'expo-splash-screen'
import { useFonts } from 'expo-font'
import { Cinzel_400Regular, Cinzel_600SemiBold, Cinzel_700Bold } from '@expo-google-fonts/cinzel'
import { AuthProvider, useAuthContext } from '@/components/AuthProvider'
import { BrandMark } from '@/components/BrandMark'
import { BRAND } from '@/constants/brand'
import Head from 'expo-router/head'
import { ThemeProvider } from '@/hooks/useTheme'
import { useCampaigns } from '@runechronicle/api'

SplashScreen.preventAutoHideAsync()

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

export default function RootLayout() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  const [fontsLoaded] = useFonts({ Cinzel_400Regular, Cinzel_600SemiBold, Cinzel_700Bold })

  // Authenticated SPA screens use stored theme and viewport dimensions. Render
  // the same branded shell on the server and first client pass before reading them.
  if (!mounted || !fontsLoaded) return (
    <>
      <Head><title>{`${BRAND.name} — ${BRAND.tagline}`}</title></Head>
      <View style={{ flex: 1, backgroundColor: BRAND.palette.arcaneBlack, alignItems: 'center', justifyContent: 'center', gap: 24 }}>
        <BrandMark size={88} />
        <ActivityIndicator color={BRAND.palette.antiqueGold} accessibilityLabel="Loading RuneChronicle" />
      </View>
    </>
  )

  return (
    <ThemeProvider>
      <Head><title>{`${BRAND.name} — ${BRAND.tagline}`}</title></Head>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RootStack />
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}

function RootStack() {
  const { session, isLoading } = useAuthContext()
  const { data: campaigns, isLoading: campaignsLoading } = useCampaigns()
  const segments = useSegments()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading) SplashScreen.hideAsync()
  }, [isLoading])

  // Central auth guard — runs whenever session or location changes.
  // The callback page itself never calls router.navigate; it just
  // exchanges the code and lets this effect handle the redirect.
  useEffect(() => {
    if (isLoading || (session && campaignsLoading)) return

    const segment0 = String(segments[0] ?? '')
    const inApp      = segment0 === '(app)'
    const inAuth     = segment0 === '(auth)'
    const inCallback = segment0 === 'auth'   // /auth/callback
    const inInvite   = segment0 === 'invite'
    const inJoin     = segment0 === 'join'

    if (session) {
      // Authenticated → go to app (unless already there or on an invite/join page).
      // Note: inCallback is intentionally NOT excluded here — once the session is
      // established on /auth/callback we always want to move the user into the app.
      const hasSeenOnboarding = Platform.OS === 'web' && typeof window !== 'undefined'
        ? window.localStorage.getItem('runechronicle:onboarding-seen') === '1'
        : false
      if (!inApp && !inInvite && !inJoin) {
        router.replace(session && (campaigns ?? []).length === 0 && !hasSeenOnboarding
          ? '/onboarding' as never
          : '/(app)/campaigns')
      }
    } else {
      // Not authenticated → go to sign-in (skip callback/invite/join pages).
      if (!inAuth && !inCallback && !inInvite && !inJoin) router.replace('/(auth)/sign-in')
    }
  }, [session, isLoading, campaigns, campaignsLoading, segments])

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(app)" options={{ headerShown: false }} />
      <Stack.Screen name="auth/callback" />
      <Stack.Screen name="invite/[token]" options={{ presentation: 'modal' }} />
      <Stack.Screen name="join/[campaignId]" options={{ presentation: 'modal' }} />
    </Stack>
  )
}
