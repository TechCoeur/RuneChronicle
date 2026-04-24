import { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useAuth, useJoinPublicCampaign } from '@runechronicle/api'

export default function PublicJoinScreen() {
  const { campaignId } = useLocalSearchParams<{ campaignId: string }>()
  const { session, isLoading: authLoading } = useAuth()
  const joinPublic = useJoinPublicCampaign()
  const [state, setState] = useState<'idle' | 'joining' | 'done' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!authLoading && !session) {
      router.replace('/(auth)/sign-in')
    }
  }, [authLoading, session])

  async function handleJoin() {
    if (!campaignId) return
    setState('joining')
    try {
      await joinPublic.mutateAsync({ campaignId })
      setState('done')
    } catch (err) {
      setErrorMsg((err as Error).message)
      setState('error')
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
        <Text className="text-parchment text-2xl font-bold text-center mb-2">You joined the campaign!</Text>
        <TouchableOpacity
          className="bg-gold rounded-lg px-8 py-4 mt-6"
          onPress={() => router.replace(`/(app)/campaigns/${campaignId}`)}
        >
          <Text className="text-ink font-bold text-base">Open Campaign</Text>
        </TouchableOpacity>
      </View>
    )
  }

  if (state === 'error') {
    return (
      <View className="flex-1 bg-ink items-center justify-center px-6">
        <Text className="text-5xl mb-4">⚠️</Text>
        <Text className="text-parchment text-xl font-bold text-center mb-2">Unable to Join</Text>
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
      <Text className="text-5xl mb-4">🌐</Text>
      <Text className="text-parchment text-2xl font-bold text-center mb-2">Public Campaign Join</Text>
      <Text className="text-parchment/60 text-center mb-10">Join this campaign as a Player.</Text>

      <TouchableOpacity
        className={`rounded-lg px-8 py-4 w-full items-center ${
          state === 'joining' ? 'bg-gold/50' : 'bg-gold'
        }`}
        onPress={handleJoin}
        disabled={state !== 'idle'}
      >
        {state === 'joining' ? (
          <ActivityIndicator color="#1a0a2e" />
        ) : (
          <Text className="text-ink font-bold text-base">Join Campaign</Text>
        )}
      </TouchableOpacity>
    </View>
  )
}
