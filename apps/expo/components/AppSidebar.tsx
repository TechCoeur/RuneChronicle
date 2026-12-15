import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch } from 'react-native'
import { router, useSegments } from 'expo-router'
import { useAuth, signOut } from '@runechronicle/api'
import { AppLogo } from '@/components/AppLogo'
import { TechCoeurEndorsement } from '@/components/TechCoeurEndorsement'
import { Ionicons } from '@expo/vector-icons'
import { BRAND } from '@/constants/brand'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

const NAV_ITEMS = [
  { key: 'dashboard',  label: 'Dashboard',    icon: 'grid-outline',  route: '/(app)/dashboard' },
  { key: 'characters', label: 'Characters',   icon: 'person-outline', route: '/(app)/characters' },
  { key: 'campaigns',  label: 'Campaigns',    icon: 'book-outline',  route: '/(app)/campaigns' },
  { key: 'combat',     label: 'Combat',       icon: 'shield-outline', route: '/(app)/combat' },
  { key: 'notes',      label: 'Notes',        icon: 'document-text-outline', route: '/(app)/notes' },
]

const TOOL_ITEMS = [
  { key: 'tools',             label: 'Dice Roller',  icon: 'dice-outline', route: '/(app)/tools/dice' },
  { key: 'tools/reference',   label: 'SRD Reference',icon: 'library-outline', route: '/(app)/tools/reference' },
  { key: 'profile',           label: 'Profile',      icon: 'settings-outline', route: '/(app)/profile' },
]

export function AppSidebar() {
  const { theme, isDarkMode, setDarkMode } = useTheme()
  const c = theme.colors, b = theme.borders
  const { profile } = useAuth()
  const segments: string[] = useSegments()

  // segments[0] = '(app)', segments[1] = 'dashboard' | 'campaigns' | etc.
  const activeKey = (segments[1] ?? 'dashboard').split('/')[0]

  const displayName = profile?.display_name ?? profile?.username ?? 'Adventurer'
  const initials = displayName.slice(0, 2).toUpperCase()

  async function handleSignOut() {
    await signOut()
  }

  return (
    <View style={[styles.sidebar, { backgroundColor: c.surface, borderRightColor: c.border + '55' }]}>
      {/* ── Logo + name ── */}
      <View style={styles.logoRow}>
        <AppLogo size={32} showTitle={false} animate={false} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.appName, { color: c.text, fontFamily: theme.fonts.display.family }]}>{BRAND.name}</Text>
          <View style={{ marginTop: 4 }}><TechCoeurEndorsement compact /></View>
        </View>
      </View>

      {/* ── Divider ── */}
      <View style={[styles.divider, { backgroundColor: c.border }]} />

      {/* ── Nav items ── */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={styles.navList}>
        {NAV_ITEMS.map((item) => {
          const isActive = activeKey === item.key
          return (
            <TouchableOpacity
              key={item.key}
              accessibilityRole="link"
              accessibilityLabel={item.label}
              style={[
                styles.navItem,
                isActive && { backgroundColor: c.primary + '28', borderRadius: b.md },
              ]}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.7}
            >
              <Ionicons name={item.icon as React.ComponentProps<typeof Ionicons>['name']} size={18} color={isActive ? c.accent : c.textMuted} />
              <Text style={[styles.navLabel, {
                color: isActive ? c.gem : c.textMuted,
                fontFamily: theme.fonts.body.family,
                fontWeight: isActive ? '700' : '400',
              }]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )
        })}

        {/* ── Tools section ── */}
        <View style={[styles.toolsDivider, { backgroundColor: c.border }]} />
        <Text style={[styles.toolsLabel, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
          TOOLS
        </Text>
        {TOOL_ITEMS.map((item) => (
          <TouchableOpacity
            key={item.key}
            accessibilityRole="link"
            accessibilityLabel={item.label}
            style={styles.navItem}
            onPress={() => router.push(item.route as any)}
            activeOpacity={0.7}
          >
            <Ionicons name={item.icon as React.ComponentProps<typeof Ionicons>['name']} size={18} color={c.textMuted} />
            <Text style={[styles.navLabel, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── Divider ── */}
      <View style={[styles.divider, { backgroundColor: c.border }]} />

      {/* ── User footer ── */}
      <View style={styles.footer}>
        <View style={[styles.avatarCircle, { backgroundColor: c.primary + '30', borderColor: c.primary + '60' }]}>
          <Text style={[styles.avatarText, { color: c.gem, fontFamily: theme.fonts.heading.family }]}>
            {initials}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.footerName, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
            {displayName}
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/(app)/profile')}
            activeOpacity={0.7}
          >
            <Text style={[styles.viewProfile, { color: c.accent, fontFamily: theme.fonts.caption.family }]}>
              View Profile →
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={handleSignOut} activeOpacity={0.7} style={styles.signOutBtn}>
          <Text style={[styles.signOutIcon, { color: c.textFaint }]}>⏻</Text>
        </TouchableOpacity>
      </View>

      {/* ── Dark mode toggle ── */}
      <View style={[styles.themeRow, { borderTopColor: c.border + '55' }]}>
        <Text style={[styles.themeLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
          ☀  Dark Mode
        </Text>
        <Switch
          accessibilityLabel="Dark mode"
          value={isDarkMode}
          onValueChange={setDarkMode}
          trackColor={{ false: c.border, true: c.primary + 'aa' }}
          thumbColor={isDarkMode ? c.gem : c.textMuted}
          ios_backgroundColor={c.border}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  sidebar:      { width: 220, borderRightWidth: 1, paddingTop: SPACING.lg },
  logoRow:      { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
  appName:      { fontSize: 14, letterSpacing: 0 },
  divider:      { height: 1, marginHorizontal: SPACING.lg, marginVertical: SPACING.sm, opacity: 0.4 },
  navList:      { paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs, gap: 2, paddingBottom: SPACING.md },
  toolsDivider: { height: 1, marginHorizontal: SPACING.md, marginVertical: SPACING.sm, opacity: 0.3 },
  toolsLabel:   { fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', paddingHorizontal: SPACING.md, paddingBottom: 4, marginBottom: 2 },
  navItem:      { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm + 2, gap: SPACING.sm },
  navIcon:      { fontSize: 17, width: 22, textAlign: 'center' },
  navLabel:     { fontSize: 14, flex: 1 },
  footer:       { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm },
  avatarCircle: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarText:   { fontSize: 12, fontWeight: '700' },
  footerName:   { fontSize: 13, fontWeight: '600' },
  viewProfile:  { fontSize: 11, marginTop: 2 },
  signOutBtn:   { padding: SPACING.xs },
  signOutIcon:  { fontSize: 16 },
  themeRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, borderTopWidth: 1 },
  themeLabel:   { fontSize: 12, letterSpacing: 0.5 },
})
