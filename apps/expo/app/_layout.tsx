import 'react-native-url-polyfill/auto'
import '../global.css'
import { useEffect } from 'react'
import { Stack, useRouter, useSegments } from 'expo-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import * as SplashScreen from 'expo-splash-screen'
import { AuthProvider, useAuthContext } from '@/components/AuthProvider'
import { ThemeProvider } from '@/hooks/useTheme'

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
  return (
    <ThemeProvider>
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
  const segments = useSegments()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading) SplashScreen.hideAsync()
  }, [isLoading])

  // Central auth guard — runs whenever session or location changes.
  // The callback page itself never calls router.navigate; it just
  // exchanges the code and lets this effect handle the redirect.
  useEffect(() => {
    if (isLoading) return

    const inApp      = segments[0] === '(app)'
    const inAuth     = segments[0] === '(auth)'
    const inCallback = segments[0] === 'auth'   // /auth/callback

    if (session) {
      // Authenticated → go to app (unless already there)
      if (!inApp) router.replace('/(app)/campaigns')
    } else {
      // Not authenticated → go to sign-in (skip while on callback page so
      // it can finish exchanging the code before we redirect away)
      if (!inAuth && !inCallback) router.replace('/(auth)/sign-in')
    }
  }, [session, isLoading, segments])

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(app)" />
      <Stack.Screen name="auth/callback" />
      <Stack.Screen name="invite/[token]" options={{ presentation: 'modal' }} />
    </Stack>
  )
}
