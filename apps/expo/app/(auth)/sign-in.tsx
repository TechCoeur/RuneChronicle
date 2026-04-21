import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native'
import { router } from 'expo-router'
import { signInWithGoogle, signInWithFacebook, signInWithMagicLink } from '@runechronicle/api'
import { ThemeBackground } from '@/components/backgrounds/ThemeBackground'
import { AppButton } from '@/components/AppButton'
import { AppDivider } from '@/components/AppDivider'
import { useTheme } from '@/hooks/useTheme'

export default function SignInScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders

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
      setError((err as Error).message ?? 'Failed to send magic link. Please try again.')
    } finally { setLoading(null) }
  }

  return (
    <ThemeBackground>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Logo / Title */}
          <View style={styles.hero}>
            <Text style={[styles.heroIcon, { color: c.gold }]}>{theme.emoji ?? '⚔'}</Text>
            <Text style={[styles.heroTitle, { color: c.text }]}>{theme.appTitle}</Text>
            <Text style={[styles.heroSub, { color: c.textMuted }]}>{theme.appSub}</Text>
            <Text style={[styles.headerLine, { color: c.textFaint }]}>{theme.headerLine}</Text>
          </View>

          {/* Error */}
          {error && (
            <View style={[styles.errorBanner, { backgroundColor: 'rgba(153,27,27,0.3)', borderColor: c.danger, borderRadius: b.radiusMd }]}>
              <Text style={[styles.errorText, { color: c.danger }]}>{error}</Text>
            </View>
          )}

          {/* Social sign-in */}
          <View style={styles.btnGroup}>
            <AppButton variant="secondary" size="lg" fullWidth label="Continue with Google" icon="G" onPress={handleGoogle} loading={loading === 'google'} disabled={loading !== null} />
            <AppButton variant="secondary" size="lg" fullWidth label="Continue with Facebook" icon="f" onPress={handleFacebook} loading={loading === 'facebook'} disabled={loading !== null} />
          </View>

          <AppDivider glyph="or sign in with email" />

          {/* Magic link */}
          <View style={styles.btnGroup}>
            <TextInput
              style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.radiusMd, backgroundColor: 'rgba(255,255,255,0.07)' }]}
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
              variant="gold"
              size="lg"
              fullWidth
              label={sent ? '✓ Email sent! Check your inbox' : 'Send Magic Link'}
              icon="✦"
              onPress={handleMagicLink}
              loading={loading === 'magic_link'}
              disabled={loading !== null || !email.trim()}
            />
          </View>

          {sent && (
            <Text style={[styles.sentNote, { color: c.textMuted }]}>
              Click the link in your email to sign in, or enter the 6-digit code on the next screen.
            </Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemeBackground>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 48 },
  hero: { alignItems: 'center', marginBottom: 40 },
  heroIcon: { fontSize: 52 },
  heroTitle: { fontSize: 30, fontWeight: '900', letterSpacing: 2, marginTop: 12, textAlign: 'center' },
  heroSub: { fontSize: 13, marginTop: 4, textAlign: 'center' },
  headerLine: { fontSize: 12, letterSpacing: 6, marginTop: 10 },
  errorBanner: { borderWidth: 1, paddingHorizontal: 16, paddingVertical: 10, marginBottom: 20 },
  errorText: { fontSize: 13, textAlign: 'center' },
  btnGroup: { gap: 12, marginBottom: 8 },
  input: { borderWidth: 1, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15 },
  sentNote: { fontSize: 12, textAlign: 'center', marginTop: 12 },
})
