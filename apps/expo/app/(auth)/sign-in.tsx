import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native'
import { router } from 'expo-router'
import { signInWithGoogle, signInWithFacebook, signInWithMagicLink } from '@runechronicle/api'
import { AuthButton } from '@/components/AuthButton'

export default function SignInScreen() {
  const [email, setEmail] = useState('')
  const [magicLinkSent, setMagicLinkSent] = useState(false)
  const [loading, setLoading] = useState<'google' | 'facebook' | 'magic_link' | null>(null)

  async function handleGoogle() {
    setLoading('google')
    try {
      await signInWithGoogle()
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    } finally {
      setLoading(null)
    }
  }

  async function handleFacebook() {
    setLoading('facebook')
    try {
      await signInWithFacebook()
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    } finally {
      setLoading(null)
    }
  }

  async function handleMagicLink() {
    if (!email.trim()) {
      Alert.alert('Enter your email', 'Please enter your email address to continue.')
      return
    }
    setLoading('magic_link')
    try {
      await signInWithMagicLink(email.trim())
      setMagicLinkSent(true)
      router.push({ pathname: '/(auth)/verify', params: { email: email.trim() } })
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    } finally {
      setLoading(null)
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-ink"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerClassName="flex-grow justify-center px-6 py-12"
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo / Title */}
        <View className="items-center mb-12">
          <Text className="text-gold text-5xl font-bold tracking-widest">⚔</Text>
          <Text className="text-parchment text-3xl font-bold mt-3 tracking-wide">
            RuneChronicle
          </Text>
          <Text className="text-parchment/60 text-sm mt-1">
            Your campaign awaits, adventurer
          </Text>
        </View>

        {/* Social sign-in */}
        <View className="gap-3 mb-8">
          <AuthButton
            provider="google"
            label="Continue with Google"
            onPress={handleGoogle}
            loading={loading === 'google'}
            disabled={loading !== null}
          />
          <AuthButton
            provider="facebook"
            label="Continue with Facebook"
            onPress={handleFacebook}
            loading={loading === 'facebook'}
            disabled={loading !== null}
          />
        </View>

        {/* Divider */}
        <View className="flex-row items-center mb-8">
          <View className="flex-1 h-px bg-parchment/20" />
          <Text className="text-parchment/40 mx-4 text-sm">or sign in with email</Text>
          <View className="flex-1 h-px bg-parchment/20" />
        </View>

        {/* Magic link */}
        <View className="gap-3">
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="your@email.com"
            placeholderTextColor="rgba(245, 230, 200, 0.4)"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="send"
            onSubmitEditing={handleMagicLink}
          />
          <AuthButton
            provider="magic_link"
            label="Send Magic Link"
            onPress={handleMagicLink}
            loading={loading === 'magic_link'}
            disabled={loading !== null || !email.trim()}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
