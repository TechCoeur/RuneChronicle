import { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { acceptInvitation, declineInvitation, useAuth } from '@runechronicle/api'

export default function InviteAcceptScreen() {
  const { token } = useLocalSearchParams<{ token: string }>()
  const { session, isLoading: authLoading } = useAuth()
  const [state, setState] = useState<'idle' | 'accepting' | 'declining' | 'done' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  // Redirect to sign-in if not authenticated, preserving token
  useEffect(() => {
    if (!authLoading && !session) {
      router.replace(`/(auth)/sign-in`)
      // The user will need to return to this URL after auth
    }
  }, [authLoading, session])

  async function handleAccept() {
    setState('accepting')
    try {
      await acceptInvitation(token)
      setState('done')
    } catch (err) {
      setErrorMsg((err as Error).message)
      setState('error')
    }
  }

  async function handleDecline() {
    setState('declining')
    try {
      await declineInvitation(token)
      router.replace('/(app)/campaigns')
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
      setState('idle')
    }
  }

  if (authLoading || !session) {
    return (
      <View className="flex-1 bg-ink items-center justify-center">
        <ActivityIndicator color="#c9a84c" />
      </View>
    )
  }

  if (state === 'done') {
    return (
      <View className="flex-1 bg-ink items-center justify-center px-6">
        <Text className="text-5xl mb-4">🎉</Text>
        <Text className="text-parchment text-2xl font-bold text-center mb-2">
          You've joined the campaign!
        </Text>
        <Text className="text-parchment/60 text-center mb-8">
          Your adventure begins now, adventurer.
        </Text>
        <TouchableOpacity
          className="bg-gold rounded-lg px-8 py-4"
          onPress={() => router.replace('/(app)/campaigns')}
        >
          <Text className="text-ink font-bold text-base">View Campaigns</Text>
        </TouchableOpacity>
      </View>
    )
  }

  if (state === 'error') {
    return (
      <View className="flex-1 bg-ink items-center justify-center px-6">
        <Text className="text-5xl mb-4">⚠️</Text>
        <Text className="text-parchment text-xl font-bold text-center mb-2">
          Invitation Error
        </Text>
        <Text className="text-parchment/60 text-center mb-8">{errorMsg}</Text>
        <TouchableOpacity
          className="border border-parchment/30 rounded-lg px-8 py-4"
          onPress={() => router.replace('/(app)/campaigns')}
        >
          <Text className="text-parchment">Go to Campaigns</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View className="flex-1 bg-ink items-center justify-center px-6">
      <Text className="text-5xl mb-4">⚔️</Text>
      <Text className="text-parchment text-2xl font-bold text-center mb-2">
        Campaign Invitation
      </Text>
      <Text className="text-parchment/60 text-center mb-10">
        You've been invited to join a campaign. Accept to take your place at the table.
      </Text>

      <TouchableOpacity
        className={`rounded-lg px-8 py-4 w-full items-center mb-3 ${
          state === 'accepting' ? 'bg-gold/50' : 'bg-gold'
        }`}
        onPress={handleAccept}
        disabled={state !== 'idle'}
      >
        {state === 'accepting' ? (
          <ActivityIndicator color="#1a0a2e" />
        ) : (
          <Text className="text-ink font-bold text-base">Accept Invitation</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        className="py-4 w-full items-center"
        onPress={handleDecline}
        disabled={state !== 'idle'}
      >
        <Text className="text-parchment/50 text-sm">Decline</Text>
      </TouchableOpacity>
    </View>
  )
}
