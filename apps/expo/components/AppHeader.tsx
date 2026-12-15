import { View, Text, StyleSheet } from 'react-native'
import { useTheme } from '@/hooks/useTheme'
import { AppLogo } from '@/components/AppLogo'
import { TechCoeurEndorsement } from '@/components/TechCoeurEndorsement'
import { SPACING } from '@/constants/designTokens'

export function AppHeader() {
  const { theme } = useTheme()
  const c = theme.colors

  return (
    <View style={[styles.container, { backgroundColor: c.surface, borderBottomColor: c.border + '55' }]}>
      <AppLogo size={36} showTitle={false} animate={false} />
      <View>
      <Text style={[styles.name, { color: c.gem, fontFamily: theme.fonts.display.family }]}>
        RuneChronicle
      </Text>
      <TechCoeurEndorsement compact />
      </View>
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
    fontWeight: '600',
    letterSpacing: 0.3,
  },
})
