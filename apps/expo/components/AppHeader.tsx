import { View, Text, StyleSheet, Platform } from 'react-native'
import { useTheme } from '@/hooks/useTheme'
import { AppLogo } from '@/components/AppLogo'
import { SPACING } from '@/constants/designTokens'

export function AppHeader() {
  // On web the sidebar carries the logo — no top bar needed
  if (Platform.OS === 'web') return null

  const { theme } = useTheme()
  const c = theme.colors

  return (
    <View style={[styles.container, { backgroundColor: c.surface, borderBottomColor: c.border + '55' }]}>
      <AppLogo size={36} showTitle={false} animate={false} />
      <Text style={[styles.name, { color: c.gem, fontFamily: theme.fonts.display.family }]}>
        RuneChronicle
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
    borderBottomWidth: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2,
  },
})
