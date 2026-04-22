import { View, Text, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

interface Props {
  children: React.ReactNode
  title?: string
  titleIcon?: string
  style?: object
  contentStyle?: object
}

export function AppPanel({ children, title, titleIcon, style, contentStyle }: Props) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders, g = theme.gradients, sh = theme.shadows.panel
  const isParchment = theme.name === 'Parchment'
  const bgColors: [string, string] = isParchment ? [c.surface, c.panel] : [g.panelFill[0], g.panelFill[1]]

  return (
    <View style={[sh, style]}>
      <LinearGradient colors={bgColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={[styles.panel, { borderColor: c.border, borderWidth: b.thin, borderRadius: b.lg }]}
      >
        <View style={[styles.topEdge, { backgroundColor: c.borderHover, borderTopLeftRadius: b.lg, borderTopRightRadius: b.lg }]} />
        {title && (
          <View style={[styles.titleRow, { borderBottomColor: c.border }]}>
            {titleIcon && <Text style={styles.titleIcon}>{titleIcon}</Text>}
            <Text style={[styles.titleText, { color: c.goldMid }]}>{title}</Text>
          </View>
        )}
        <View style={[styles.content, contentStyle]}>{children}</View>
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  panel:    { overflow: 'hidden', position: 'relative' },
  topEdge:  { position: 'absolute', top: 0, left: 0, right: 0, height: 1, opacity: 0.45, zIndex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg, paddingBottom: SPACING.md, borderBottomWidth: 1, marginBottom: SPACING.sm },
  titleIcon:{ fontSize: 16 },
  titleText:{ fontSize: 15, fontWeight: '700', letterSpacing: 1 },
  content:  { padding: SPACING.lg },
})
