import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native'
import { router, useSegments } from 'expo-router'
import { signOut } from '@runechronicle/api'
import { useAuthContext } from '@/components/AuthProvider'
import { Ionicons } from '@expo/vector-icons'
import { AppLogo } from './AppLogo'
import { TechCoeurEndorsement } from './TechCoeurEndorsement'
import { useTheme } from '@/hooks/useTheme'
import { WORKSPACE_NAV, activeNavigationKey } from '@/constants/navigation'
import { WORKSPACE } from '@/constants/workspace'

export function AppSidebar() {
  const { theme } = useTheme()
  const c = theme.colors
  const { profile } = useAuthContext()
  const activeKey = activeNavigationKey(useSegments())
  const name = profile?.display_name ?? profile?.username ?? 'Adventurer'
  return (
    <View
      style={[
        s.sidebar,
        { backgroundColor: c.surface, borderRightColor: c.border + '66' },
      ]}
    >
      <View style={s.brand}>
        <AppLogo size={38} showTitle={false} animate={false} />
        <View>
          <Text
            style={{
              color: c.text,
              fontFamily: theme.fonts.display.family,
              fontSize: 15,
            }}
          >
            RuneChronicle
          </Text>
          <Text
            style={{
              color: c.textFaint,
              fontSize: 8,
              marginTop: 4,
              letterSpacing: 0.7,
            }}
          >
            YOUR ADVENTURE JOURNAL
          </Text>
        </View>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 14, gap: 24 }}
      >
        {(['workspace', 'table'] as const).map((group) => (
          <View key={group} style={{ gap: 5 }}>
            <Text style={[s.group, { color: c.textFaint }]}>
              {group === 'workspace' ? 'YOUR WORKSPACE' : 'AT THE TABLE'}
            </Text>
            {WORKSPACE_NAV.filter((item) => item.group === group).map(
              (item) => {
                const active = activeKey === item.key
                return (
                  <TouchableOpacity
                    key={item.key}
                    accessibilityRole="link"
                    accessibilityLabel={item.label}
                    accessibilityState={{ selected: active }}
                    onPress={() => router.push(item.route as never)}
                    style={[
                      s.nav,
                      {
                        backgroundColor: active
                          ? c.primary + '24'
                          : 'transparent',
                      },
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={18}
                      color={active ? c.accent : c.textMuted}
                    />
                    <Text
                      style={{
                        flex: 1,
                        color: active ? c.text : c.textMuted,
                        fontSize: 13,
                        fontWeight: active ? '600' : '400',
                      }}
                    >
                      {item.label}
                    </Text>
                    {active && (
                      <View
                        style={{
                          width: 4,
                          height: 4,
                          borderRadius: 2,
                          backgroundColor: c.goldMid,
                        }}
                      />
                    )}
                  </TouchableOpacity>
                )
              },
            )}
          </View>
        ))}
        <View
          style={[
            s.invitation,
            { backgroundColor: c.panel, borderColor: c.border + '66' },
          ]}
        >
          <Ionicons name="sparkles-outline" size={18} color={c.goldMid} />
          <Text style={{ color: c.text, fontSize: 13, lineHeight: 20 }}>
            Every adventure deserves a story.
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="New Campaign"
            onPress={() => router.push('/(app)/campaigns/new')}
            style={s.create}
          >
            <Text style={{ color: c.accent, fontWeight: '600', fontSize: 12 }}>
              Begin a new campaign
            </Text>
            <Ionicons name="arrow-forward" size={14} color={c.accent} />
          </TouchableOpacity>
        </View>
      </ScrollView>
      <View style={[s.footer, { borderTopColor: c.border + '66' }]}>
        <TouchableOpacity
          accessibilityRole="link"
          accessibilityLabel="Profile"
          onPress={() => router.push('/(app)/profile')}
          style={s.profile}
        >
          <View style={[s.avatar, { backgroundColor: c.primary + '30' }]}>
            <Text style={{ color: c.accent, fontSize: 12, fontWeight: '600' }}>
              {name.slice(0, 2).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              numberOfLines={1}
              style={{ color: c.text, fontSize: 13, fontWeight: '600' }}
            >
              {name}
            </Text>
            <Text style={{ color: c.textFaint, fontSize: 11, marginTop: 3 }}>
              Your account
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          onPress={() => void signOut()}
          style={{ padding: 10 }}
        >
          <Ionicons name="log-out-outline" size={18} color={c.textMuted} />
        </TouchableOpacity>
      </View>
      <View style={{ alignItems: 'center', paddingVertical: 14 }}>
        <TechCoeurEndorsement compact />
      </View>
    </View>
  )
}
const s = StyleSheet.create({
  sidebar: { width: WORKSPACE.sidebarWidth, borderRightWidth: 1 },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 27,
  },
  group: {
    paddingHorizontal: 12,
    marginBottom: 8,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.5,
  },
  nav: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    borderRadius: 9,
  },
  invitation: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
    marginTop: 8,
  },
  create: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  footer: {
    borderTopWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  profile: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
