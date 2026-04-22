import { View, Text, TouchableOpacity, Alert, ScrollView, Image, StyleSheet } from 'react-native'
import { signOut, useAuth } from '@runechronicle/api'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

export default function ProfileScreen() {
  const { session, profile } = useAuth()
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  async function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive',
        onPress: async () => {
          try { await signOut() }
          catch (err) { Alert.alert('Error', (err as Error).message) }
        },
      },
    ])
  }

  const displayName = profile?.display_name ?? profile?.username ?? session?.user?.email ?? 'Adventurer'
  const email = session?.user?.email ?? ''
  const initials = displayName.slice(0, 2).toUpperCase()

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

      {/* ── Hero ── */}
      <View style={[styles.heroSection, { paddingTop: 60 }]}>
        {/* Glow ring behind avatar */}
        <View style={[styles.avatarGlow, { backgroundColor: c.accent + '22', borderColor: c.accent + '55' }]}>
          {profile?.avatar_url ? (
            <Image
              source={{ uri: profile.avatar_url }}
              style={[styles.avatar, { borderColor: c.goldMid }]}
            />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback, { borderColor: c.goldMid, backgroundColor: c.primary + '66' }]}>
              <Text style={[styles.avatarInitials, { color: c.gem, fontFamily: theme.fonts.display.family }]}>
                {initials}
              </Text>
            </View>
          )}
        </View>

        <Text style={[styles.name, { color: c.gem, fontFamily: theme.fonts.heading.family }]}>
          {displayName}
        </Text>
        {profile?.username && (
          <Text style={[styles.username, { color: c.goldMid, fontFamily: theme.fonts.caption.family }]}>
            @{profile.username}
          </Text>
        )}
        <Text style={[styles.email, { color: c.textMuted }]}>{email}</Text>
      </View>

      {/* ── Rune divider ── */}
      <View style={styles.runeRow}>
        <View style={[styles.runeLine, { backgroundColor: c.border }]} />
        <Text style={[styles.runeGlyph, { color: c.goldMid }]}>{theme.dividerGlyph}</Text>
        <View style={[styles.runeLine, { backgroundColor: c.border }]} />
      </View>

      {/* ── Theme section ── */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
          Appearance
        </Text>
        <ThemeSwitcher />
      </View>

      {/* ── Account section ── */}
      {profile?.username && (
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
            Account
          </Text>
          <View style={[styles.infoRow, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}>
            <Text style={[styles.infoLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Username</Text>
            <Text style={[styles.infoValue, { color: c.text }]}>@{profile.username}</Text>
          </View>
        </View>
      )}

      {/* ── Sign out ── */}
      <View style={[styles.section, { marginTop: SPACING.sm }]}>
        <TouchableOpacity
          style={[styles.signOutBtn, { borderColor: c.danger + '55', backgroundColor: c.danger + '11', borderRadius: b.md }]}
          onPress={handleSignOut}
          activeOpacity={0.8}
        >
          <Text style={[styles.signOutText, { color: c.danger, fontFamily: theme.fonts.btn.family }]}>
            Sign Out
          </Text>
        </TouchableOpacity>
      </View>

      {/* Footer runes */}
      <Text style={[styles.footerRunes, { color: c.textFaint }]}>{theme.headerLine}</Text>

    </ScrollView>
  )
}

const styles = StyleSheet.create({
  flex:           { flex: 1 },
  scroll:         { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxxl },
  heroSection:    { alignItems: 'center', gap: SPACING.sm, paddingBottom: SPACING.xl },
  avatarGlow:     { width: 116, height: 116, borderRadius: 58, alignItems: 'center', justifyContent: 'center', borderWidth: 1, marginBottom: SPACING.xs },
  avatar:         { width: 96, height: 96, borderRadius: 48, borderWidth: 2 },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { fontSize: 32, fontWeight: '900' },
  name:           { fontSize: 22, fontWeight: '800', letterSpacing: 1, textAlign: 'center' },
  username:       { fontSize: 12, letterSpacing: 2, textTransform: 'uppercase' },
  email:          { fontSize: 13 },
  runeRow:        { flexDirection: 'row', alignItems: 'center', marginVertical: SPACING.lg },
  runeLine:       { flex: 1, height: 1 },
  runeGlyph:      { fontSize: 16, marginHorizontal: SPACING.md },
  section:        { marginBottom: SPACING.lg, gap: SPACING.sm },
  sectionLabel:   { fontSize: 9, letterSpacing: 2.5, textTransform: 'uppercase', marginBottom: SPACING.xs },
  infoRow:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, borderWidth: 1 },
  infoLabel:      { fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase' },
  infoValue:      { fontSize: 14 },
  signOutBtn:     { borderWidth: 1, paddingVertical: SPACING.md, alignItems: 'center' },
  signOutText:    { fontSize: 14, fontWeight: '600', letterSpacing: 1 },
  footerRunes:    { fontSize: 11, letterSpacing: 8, textAlign: 'center', marginTop: SPACING.xl },
})
