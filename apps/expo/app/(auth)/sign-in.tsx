import { useState } from 'react'
import { View, Text, TextInput, KeyboardAvoidingView, Platform, StyleSheet, ScrollView, TouchableOpacity, useWindowDimensions } from 'react-native'
import { router } from 'expo-router'
import { signInWithGoogle, signInWithFacebook, signInWithMagicLink } from '@runechronicle/api'
import { ThemeBackground } from '@/components/backgrounds/ThemeBackground'
import { AppButton } from '@/components/AppButton'
import { AppLogo } from '@/components/AppLogo'
import { useTheme } from '@/hooks/useTheme'
import { BRAND } from '@/constants/brand'
import { BrandMark } from '@/components/BrandMark'
import { TechCoeurEndorsement } from '@/components/TechCoeurEndorsement'

export default function SignInScreen() {
  const { theme, isDarkMode, toggleDarkMode } = useTheme()
  const { width } = useWindowDimensions()
  const wide = width >= 900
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
          <View style={styles.topbar}>
            <View style={styles.brandRow}>
              <AppLogo size={40} showTitle={false} animate={false} />
              <View>
                <Text style={{ color: c.text, fontFamily: theme.fonts.display.family, fontSize: 18 }}>{BRAND.name}</Text>
                <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>{BRAND.attribution}</Text>
              </View>
            </View>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
              onPress={toggleDarkMode} style={[styles.modeToggle, { borderColor: c.border, backgroundColor: c.surface }]}>
              <Text style={{ color: c.textMuted }}>{isDarkMode ? '☀  Light' : '☾  Dark'}</Text>
            </TouchableOpacity>
          </View>
          <View style={[styles.main, wide && styles.mainWide]}>
            <View style={[styles.hero, wide && styles.heroWide]}>
              <Text style={[styles.eyebrow, { color: c.goldMid }]}>YOUR TABLE. YOUR WORLD. YOUR STORY.</Text>
              <View style={styles.heroMark}><BrandMark size={wide ? 180 : 100} color={c.goldMid} facetColor={c.accent} /></View>
              <Text accessibilityRole="header" style={[styles.headline, { color: c.text, fontFamily: theme.fonts.display.family, fontSize: wide ? 48 : 32, lineHeight: wide ? 62 : 42 }]}>
                Roll the dice.{'\n'}Write your legend.
              </Text>
              <Text style={[styles.description, { color: c.textMuted }]}>
                A shared chronicle for your tabletop adventures. Keep your campaigns, characters, and stories together — wherever your party gathers.
              </Text>
              <View style={[styles.features, { borderTopColor: c.border }]}>
                {['Campaign journals', 'Character sheets', 'Dice & encounters'].map((label) => (
                  <Text key={label} style={{ color: c.textMuted, fontSize: 12 }}>✦  {label}</Text>
                ))}
              </View>
            </View>
            <View style={[styles.authCard, { backgroundColor: c.surface, borderColor: c.border }]}>
              <Text style={[styles.eyebrow, { color: c.goldMid }]}>THE NEXT CHAPTER</Text>
              <Text accessibilityRole="header" style={[styles.formTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Welcome, adventurer.</Text>
              <Text style={[styles.formSub, { color: c.textMuted }]}>Sign in or create your account to join the story.</Text>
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

          <Text style={[styles.emailLabel, { color: c.textMuted }]}>Email address</Text>
          <TextInput
            style={[styles.input, {
              color: c.text,
              borderColor: sent ? c.success : c.border,
              borderRadius: b.md,
              backgroundColor: c.surface,
              fontFamily: theme.fonts.body.family,
            }]}
            accessibilityLabel="Email address"
            placeholder="you@example.com"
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
            variant="primary" size="lg" fullWidth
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

              <Text style={[styles.authNote, { color: c.textFaint }]}>No password to remember. Just a little magic.</Text>
            </View>
          </View>
          <View style={[styles.footer, { borderTopColor: c.border }]}>
            <TechCoeurEndorsement />
            <Text style={{ color: c.textFaint, fontSize: 12 }}>Every adventure deserves a story.</Text>
          </View>
        </ScrollView>

      </KeyboardAvoidingView>
    </ThemeBackground>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1, width: '100%', maxWidth: 1280, alignSelf: 'center', paddingHorizontal: 24 },
  topbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 24, gap: 12 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  modeToggle: { paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderRadius: 8 },
  main: { flex: 1, justifyContent: 'center', gap: 32, paddingVertical: 32 },
  mainWide: { flexDirection: 'row', alignItems: 'center', gap: 72, paddingVertical: 56 },
  hero: { alignItems: 'flex-start', gap: 18 },
  heroWide: { flex: 1 },
  heroMark: { alignSelf: 'flex-start', marginLeft: -10 },
  eyebrow: { fontSize: 10, letterSpacing: 2, fontWeight: '600' },
  headline: { letterSpacing: -0.5 },
  description: { maxWidth: 480, fontSize: 16, lineHeight: 26 },
  features: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, paddingTop: 24, borderTopWidth: 1, marginTop: 8 },
  authCard: { width: '100%', maxWidth: 440, alignSelf: 'center', borderWidth: 1, borderRadius: 16, padding: 24 },
  formTitle: { fontSize: 25, marginTop: 12, lineHeight: 34 },
  formSub: { fontSize: 14, lineHeight: 22, marginTop: 8, marginBottom: 28 },
  panel: { gap: 14 },
  socialRow: { flexDirection: 'row', gap: 12 },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 6 },
  orLine: { flex: 1, height: 1 },
  orText: { fontSize: 11 },
  emailLabel: { fontSize: 12, marginBottom: -6 },
  input: { borderWidth: 1, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15 },
  errorBanner: { borderWidth: 1, padding: 12 },
  errorText: { fontSize: 13, textAlign: 'center' },
  sentNote: { fontSize: 12, textAlign: 'center', lineHeight: 18 },
  authNote: { fontSize: 11, textAlign: 'center', marginTop: 20, lineHeight: 18 },
  footer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingVertical: 16, borderTopWidth: 1 },
})
