import { useState } from 'react'
import { View, Text, TextInput, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native'
import { router } from 'expo-router'
import { signInWithGoogle, signInWithFacebook, signInWithMagicLink } from '@runechronicle/api'
import { ThemeBackground } from '@/components/backgrounds/ThemeBackground'
import { AppButton } from '@/components/AppButton'
import { AppDivider } from '@/components/AppDivider'
import { AppLogo } from '@/components/AppLogo'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

export default function SignInScreen() {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState<'google' | 'facebook' | 'magic_link' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  function clearError() { if (error) setError(null) }

  async function handleGoogle() {
    setError(null); setLoading('google')
    try { await signInWithGoogle() } catch (err) { setError((err as Error).message) } finally { setLoading(null) }
  }

  async function handleFacebook() {
    setError(null); setLoading('facebook')
    try { await signInWithFacebook() } catch (err) { setError((err as Error).message) } finally { setLoading(null) }
  }

  async function handleMagicLink() {
    if (!email.trim()) { setError('Please enter your email address.'); return }
    setError(null); setSent(false); setLoading('magic_link')
    try {
      await signInWithMagicLink(email.trim())
      setSent(true)
      router.push({ pathname: '/(auth)/verify', params: { email: email.trim() } })
    } catch (err) {
      setError((err as Error).message ?? 'Failed to send magic link.')
    } finally { setLoading(null) }
  }

  return (
    <ThemeBackground>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Logo */}
          <View style={styles.hero}>
            <AppLogo size={110} showTitle animate />
            <Text style={[styles.headerLine, { color: c.textFaint, letterSpacing: 8 }]}>{theme.headerLine}</Text>
          </View>

          <AppDivider style={{ marginHorizontal: SPACING.lg }} />

          {/* Error */}
          {error && (
            <View style={[styles.errorBanner, { backgroundColor: c.danger + '28', borderColor: c.danger, borderRadius: b.md }]}>
              <Text style={[styles.errorText, { color: c.danger }]}>{error}</Text>
            </View>
          )}

          {/* Social sign-in */}
          <View style={styles.group}>
            <AppButton variant="secondary" size="lg" fullWidth label="Continue with Google"   icon="G" onPress={handleGoogle}   loading={loading === 'google'}   disabled={loading !== null} />
            <AppButton variant="secondary" size="lg" fullWidth label="Continue with Facebook" icon="f" onPress={handleFacebook} loading={loading === 'facebook'} disabled={loading !== null} />
          </View>

          <AppDivider glyph="or sign in with email" style={{ marginHorizontal: SPACING.lg }} />

          {/* Magic link */}
          <View style={styles.group}>
            <TextInput
              style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.surface }]}
              placeholder="your@email.com"
              placeholderTextColor={c.textFaint}
              value={email}
              onChangeText={(t) => { setEmail(t); clearError() }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="send"
              onSubmitEditing={handleMagicLink}
            />
            <AppButton
              variant="gold" size="lg" fullWidth
              label={sent ? '✓ Check your inbox' : 'Send Magic Link'}
              icon="✦"
              onPress={handleMagicLink}
              loading={loading === 'magic_link'}
              disabled={loading !== null || !email.trim()}
            />
          </View>

          {sent && (
            <Text style={[styles.sentNote, { color: c.textMuted }]}>
              Click the link in your email to sign in, or enter the 6-digit code.
            </Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemeBackground>
  )
}

const styles = StyleSheet.create({
  flex:        { flex: 1 },
  scroll:      { flexGrow: 1, justifyContent: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.xxxl },
  hero:        { alignItems: 'center', marginBottom: SPACING.lg, gap: SPACING.md },
  headerLine:  { fontSize: 13 },
  errorBanner: { borderWidth: 1, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, marginBottom: SPACING.lg },
  errorText:   { fontSize: 13, textAlign: 'center' },
  group:       { gap: SPACING.md, marginBottom: SPACING.sm },
  input:       { borderWidth: 1, paddingHorizontal: SPACING.lg, paddingVertical: 14, fontSize: 15 },
  sentNote:    { fontSize: 12, textAlign: 'center', marginTop: SPACING.md },
})
