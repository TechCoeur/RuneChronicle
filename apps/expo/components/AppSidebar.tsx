import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import { router, useSegments } from 'expo-router'
import { useAuth, signOut } from '@runechronicle/api'
import { AppLogo } from '@/components/AppLogo'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

const NAV_ITEMS = [
  { key: 'dashboard',  label: 'Dashboard',    icon: '◈' },
  { key: 'characters', label: 'Characters',   icon: '🧙' },
  { key: 'campaigns',  label: 'Campaigns',    icon: '⚔' },
  { key: 'tools',      label: 'Dice & Tools', icon: '🎲' },
  { key: 'profile',    label: 'Profile',      icon: '🪄' },
]

export function AppSidebar() {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const { profile } = useAuth()
  const segments = useSegments()

  // segments[0] = '(app)', segments[1] = 'dashboard' | 'campaigns' | etc.
  const activeKey = (segments[1] ?? 'dashboard').split('/')[0]

  const displayName = profile?.display_name ?? profile?.username ?? 'Adventurer'
  const initials = displayName.slice(0, 2).toUpperCase()

  async function handleSignOut() {
    await signOut()
  }

  return (
    <View style={[styles.sidebar, { backgroundColor: c.surface, borderRightColor: c.border + '55' }]}>
      {/* Logo + name */}
      <View style={styles.logoRow}>
        <AppLogo size={36} showTitle={false} animate={false} />
        <Text style={[styles.appName, { color: c.gem, fontFamily: theme.fonts.display.family }]}>
          RuneChronicle
        </Text>
      </View>

      {/* Divider */}
      <View style={[styles.divider, { backgroundColor: c.border }]} />

      {/* Nav items */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {NAV_ITEMS.map((item) => {
          const isActive = activeKey === item.key
          return (
            <TouchableOpacity
              key={item.key}
              style={[
                styles.navItem,
                isActive && { backgroundColor: c.goldMid + '18', borderRadius: b.md },
              ]}
              onPress={() => router.push(`/(app)/${item.key}` as any)}
              activeOpacity={0.7}
            >
              <Text style={[styles.navIcon, { opacity: isActive ? 1 : 0.55 }]}>
                {item.icon}
              </Text>
              <Text style={[
                styles.navLabel,
                {
                  color: isActive ? c.goldMid : c.textMuted,
                  fontFamily: theme.fonts.body.family,
                  fontWeight: isActive ? '700' : '400',
                },
              ]}>
                {item.label}
              </Text>
              {isActive && (
                <View style={[styles.activeBar, { backgroundColor: c.goldMid, borderRadius: b.full }]} />
              )}
            </TouchableOpacity>
          )
        })}
      </ScrollView>

      {/* Divider */}
      <View style={[styles.divider, { backgroundColor: c.border }]} />

      {/* User footer */}
      <View style={styles.footer}>
        <View style={[styles.avatarCircle, { backgroundColor: c.goldMid + '22', borderColor: c.goldMid + '55' }]}>
          <Text style={[styles.avatarText, { color: c.goldMid, fontFamily: theme.fonts.heading.family }]}>
            {initials}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.footerName, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
            {displayName}
          </Text>
          <TouchableOpacity onPress={handleSignOut} activeOpacity={0.7}>
            <Text style={[styles.signOut, { color: c.danger, fontFamily: theme.fonts.caption.family }]}>
              Sign out
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  sidebar:      { width: 220, borderRightWidth: 1, paddingVertical: SPACING.lg },
  logoRow:      { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
  appName:      { fontSize: 15, fontWeight: '900', letterSpacing: 1.5 },
  divider:      { height: 1, marginHorizontal: SPACING.lg, marginVertical: SPACING.sm, opacity: 0.4 },
  navItem:      { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm + 2, gap: SPACING.sm, marginHorizontal: SPACING.sm, position: 'relative' },
  navIcon:      { fontSize: 18, width: 24, textAlign: 'center' },
  navLabel:     { fontSize: 14, flex: 1 },
  activeBar:    { position: 'absolute', left: 0, top: '20%', bottom: '20%', width: 3 },
  footer:       { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm },
  avatarCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  avatarText:   { fontSize: 13, fontWeight: '700' },
  footerName:   { fontSize: 13, fontWeight: '600' },
  signOut:      { fontSize: 11, marginTop: 2 },
})
