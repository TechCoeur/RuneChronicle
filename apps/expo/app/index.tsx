import { Redirect } from 'expo-router'
import { useAuth } from '@runechronicle/api'

export default function Index() {
  const { session, isLoading } = useAuth()

  if (isLoading) return null

  return session ? (
    <Redirect href="/(app)/campaigns" />
  ) : (
    <Redirect href="/(auth)/sign-in" />
  )
}
