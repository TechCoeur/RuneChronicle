import { useState } from 'react'
import { View, Text, TextInput, Alert, TouchableOpacity } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { verifyOtp, signInWithMagicLink } from '@runechronicle/api'

export default function VerifyScreen() {
  const { email } = useLocalSearchParams<{ email: string }>()
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resent, setResent] = useState(false)

  async function handleVerify() {
    if (otp.length < 6) {
      Alert.alert('Enter the 6-digit code from your email.')
      return
    }
    setLoading(true)
    try {
      await verifyOtp(email, otp)
      // Auth state change will redirect automatically via root layout
    } catch (err) {
      Alert.alert('Invalid code', 'Please check the code and try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    try {
      await signInWithMagicLink(email)
      setResent(true)
      setTimeout(() => setResent(false), 30_000)
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  return (
    <View className="flex-1 bg-ink justify-center px-6">
      <View className="items-center mb-10">
        <Text className="text-5xl mb-4">✉️</Text>
        <Text className="text-parchment text-2xl font-bold text-center">Check your email</Text>
        <Text className="text-parchment/60 text-sm text-center mt-2">
          We sent a magic link and 6-digit code to{'\n'}
          <Text className="text-gold">{email}</Text>
        </Text>
      </View>

      <TextInput
        className="bg-white/10 text-parchment text-center text-3xl tracking-widest rounded-lg px-4 py-4 border border-parchment/20 mb-4"
        placeholder="000000"
        placeholderTextColor="rgba(245, 230, 200, 0.3)"
        value={otp}
        onChangeText={(t) => setOtp(t.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        maxLength={6}
      />

      <TouchableOpacity
        className={`rounded-lg py-4 items-center ${
          loading ? 'bg-gold/50' : 'bg-gold'
        }`}
        onPress={handleVerify}
        disabled={loading}
      >
        <Text className="text-ink font-bold text-base">
          {loading ? 'Verifying…' : 'Verify Code'}
        </Text>
      </TouchableOpacity>

      <View className="flex-row justify-center mt-6 gap-2">
        <Text className="text-parchment/40 text-sm">Didn't receive it?</Text>
        <TouchableOpacity onPress={handleResend} disabled={resent}>
          <Text className={`text-sm ${resent ? 'text-parchment/40' : 'text-gold'}`}>
            {resent ? 'Sent!' : 'Resend'}
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        className="mt-4 items-center"
        onPress={() => router.back()}
      >
        <Text className="text-parchment/40 text-sm">← Back to sign in</Text>
      </TouchableOpacity>
    </View>
  )
}
