import { useState } from 'react'
import { View, Text, TextInput, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native'
import { router } from 'expo-router'
import { signInWithGoogle, signInWithFacebook, signInWithMagicLink } from '@runechronicle/api'
import { ThemeBackground } from '@/components/backgrounds/ThemeBackground'
import { AppButton } from '@/components/AppButton'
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

        {/* ── Hero ── */}
        <View style={styles.hero}>
          <AppLogo size={120} showTitle={false} animate />
          <Text style={[styles.appTitle, { color: c.gem, fontFamily: theme.fonts.display.family }]}>
            RuneChronicle
          </Text>
          <Text style={[styles.appSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
            Tome of the Adventurer
          </Text>
        </View>

        {/* ── Rune divider ── */}
        <View style={styles.runeRow}>
          <View style={[styles.runeLine, { backgroundColor: c.border }]} />
          <Text style={[styles.runeGlyph, { color: c.goldMid }]}>{theme.dividerGlyph}</Text>
          <View style={[styles.runeLine, { backgroundColor: c.border }]} />
        </View>

        {/* ── Auth panel ── */}
        <View style={styles.panel}>

          {error && (
            <View style={[styles.errorBanner, { backgroundColor: c.danger + '22', borderColor: c.danger, borderRadius: b.md }]}>
              <Text style={[styles.errorText, { color: c.danger }]}>{error}</Text>
            </View>
          )}

          {/* Social — side by side */}
          <View style={styles.socialRow}>
            <View style={{ flex: 1 }}>
              <AppButton variant="secondary" size="md" fullWidth label="Google" icon="G"
                onPress={handleGoogle} loading={loading === 'google'} disabled={loading !== null} />
            </View>
            <View style={{ flex: 1 }}>
              <AppButton variant="secondary" size="md" fullWidth label="Facebook" icon="f"
                onPress={handleFacebook} loading={loading === 'facebook'} disabled={loading !== null} />
            </View>
          </View>

          {/* "or" row */}
          <View style={styles.orRow}>
            <View style={[styles.orLine, { backgroundColor: c.border }]} />
            <Text style={[styles.orText, { color: c.textMuted }]}>or sign in with email</Text>
            <View style={[styles.orLine, { backgroundColor: c.border }]} />
          </View>

          {/* Email */}
          <TextInput
            style={[styles.input, {
              color: c.text,
              borderColor: sent ? c.success : c.border,
              borderRadius: b.md,
              backgroundColor: c.surface,
              fontFamily: theme.fonts.body.family,
            }]}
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

          {sent && (
            <Text style={[styles.sentNote, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              Click the link in your email to sign in, or enter the 6-digit code.
            </Text>
          )}
        </View>

        {/* Footer runes */}
        <Text style={[styles.footerRunes, { color: c.textFaint }]}>{theme.headerLine}</Text>

      </KeyboardAvoidingView>
    </ThemeBackground>
  )
}

const styles = StyleSheet.create({
  flex:        { flex: 1 },
  hero:        { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, paddingTop: SPACING.xxxl },
  appTitle:    { fontSize: 28, fontWeight: '900', letterSpacing: 3, textAlign: 'center', marginTop: SPACING.sm },
  appSub:      { fontSize: 10, letterSpacing: 4, textTransform: 'uppercase', textAlign: 'center' },
  runeRow:     { flexDirection: 'row', alignItems: 'center', marginHorizontal: SPACING.xl, marginVertical: SPACING.md },
  runeLine:    { flex: 1, height: 1 },
  runeGlyph:   { fontSize: 18, marginHorizontal: SPACING.md },
  panel:       { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xl, gap: SPACING.md },
  socialRow:   { flexDirection: 'row', gap: SPACING.md },
  orRow:       { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  orLine:      { flex: 1, height: 1 },
  orText:      { fontSize: 11, letterSpacing: 1 },
  input:       { borderWidth: 1, paddingHorizontal: SPACING.lg, paddingVertical: 14, fontSize: 15 },
  errorBanner: { borderWidth: 1, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm },
  errorText:   { fontSize: 13, textAlign: 'center' },
  sentNote:    { fontSize: 11, textAlign: 'center', letterSpacing: 0.5, marginTop: -SPACING.xs },
  footerRunes: { fontSize: 12, letterSpacing: 8, textAlign: 'center', paddingBottom: SPACING.xl },
})
