import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native'
import { router } from 'expo-router'
import { signInWithGoogle, signInWithFacebook, signInWithMagicLink } from '@runechronicle/api'
import { AuthButton } from '@/components/AuthButton'

export default function SignInScreen() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState<'google' | 'facebook' | 'magic_link' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  function clearError() {
    if (error) setError(null)
  }

  async function handleGoogle() {
    setError(null)
    setLoading('google')
    try {
      await signInWithGoogle()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(null)
    }
  }

  async function handleFacebook() {
    setError(null)
    setLoading('facebook')
    try {
      await signInWithFacebook()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(null)
    }
  }

  async function handleMagicLink() {
    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }
    setError(null)
    setSent(false)
    setLoading('magic_link')
    try {
      await signInWithMagicLink(email.trim())
      setSent(true)
      router.push({ pathname: '/(auth)/verify', params: { email: email.trim() } })
    } catch (err) {
      console.error('[SignIn] magic link error:', err)
      setError((err as Error).message ?? 'Failed to send magic link. Please try again.')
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

        {/* Inline error banner */}
        {error && (
          <View className="bg-red-900/40 border border-red-500/50 rounded-lg px-4 py-3 mb-6">
            <Text className="text-red-300 text-sm text-center">{error}</Text>
          </View>
        )}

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
            onChangeText={(t) => { setEmail(t); clearError() }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="send"
            onSubmitEditing={handleMagicLink}
          />
          <AuthButton
            provider="magic_link"
            label={sent ? 'Email sent! Check your inbox' : 'Send Magic Link'}
            onPress={handleMagicLink}
            loading={loading === 'magic_link'}
            disabled={loading !== null || !email.trim()}
          />
        </View>

        {sent && (
          <Text className="text-parchment/50 text-xs text-center mt-4">
            Click the link in your email to sign in, or enter the 6-digit code on the next screen.
          </Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
