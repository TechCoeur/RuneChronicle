import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from 'react-native'
import { router, useSegments } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useAuthContext } from '@/components/AuthProvider'
import { useTheme } from '@/hooks/useTheme'
import { AppLogo } from './AppLogo'
import { TechCoeurEndorsement } from './TechCoeurEndorsement'
import { WORKSPACE_NAV, activeNavigationKey } from '@/constants/navigation'
export function AppHeader() {
  const insets = useSafeAreaInsets()
  const { theme, isDarkMode, toggleDarkMode } = useTheme()
  const c = theme.colors
  const { width } = useWindowDimensions()
  const wide = Platform.OS === 'web' && width >= 900
  const key = activeNavigationKey(useSegments())
  const title =
    WORKSPACE_NAV.find((item) => item.key === key)?.label ??
    (key === 'profile' ? 'Your account' : 'Adventure tools')
  const { profile } = useAuthContext()
  const name = profile?.display_name ?? profile?.username ?? 'Adventurer'
  return (
    <View
      style={[
        s.header,
        {
          backgroundColor: c.surface,
          borderBottomColor: c.border + '66',
          paddingHorizontal: wide ? 32 : 18,
          paddingTop: 10 + (Platform.OS === 'web' ? 0 : insets.top),
        },
      ]}
    >
      {wide ? (
        <View style={s.crumb}>
          <Text style={{ color: c.textFaint, fontSize: 12 }}>Workspace</Text>
          <Ionicons name="chevron-forward" size={12} color={c.textFaint} />
          <Text style={{ color: c.text, fontSize: 12, fontWeight: '600' }}>
            {title}
          </Text>
        </View>
      ) : (
        <View style={s.crumb}>
          <AppLogo size={30} showTitle={false} animate={false} />
          <View>
            <Text
              style={{
                color: c.text,
                fontSize: 14,
                fontFamily: theme.fonts.display.family,
              }}
            >
              RuneChronicle
            </Text>
            <TechCoeurEndorsement compact />
          </View>
        </View>
      )}
      <View style={s.actions}>
        {width >= 360 && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Open dice roller"
            onPress={() => router.push('/(app)/tools/dice')}
            style={[s.icon, { borderColor: c.border + '77' }]}
          >
            <Ionicons name="dice-outline" size={18} color={c.goldMid} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
          onPress={toggleDarkMode}
          style={s.icon}
        >
          <Ionicons
            name={isDarkMode ? 'sunny-outline' : 'moon-outline'}
            size={18}
            color={c.textMuted}
          />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          onPress={() => router.push('/(app)/profile')}
          style={[
            s.avatar,
            { backgroundColor: c.primary + '24', borderColor: c.border + '99' },
          ]}
        >
          <Text style={{ color: c.accent, fontSize: 11, fontWeight: '600' }}>
            {name.slice(0, 2).toUpperCase()}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}
const s = StyleSheet.create({
  header: {
    minHeight: 68,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 10,
  },
  crumb: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  icon: {
    width: 34,
    height: 38,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 3,
  },
})
