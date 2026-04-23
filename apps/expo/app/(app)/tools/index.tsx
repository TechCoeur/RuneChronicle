import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

interface ToolCard {
  title: string
  description: string
  icon: keyof typeof Ionicons.glyphMap
  route: string
  accentColor: string
}

const TOOLS: ToolCard[] = [
  {
    title: 'Dice Roller',
    description: 'Roll d4 through d100, set modifiers, and track your roll history.',
    icon: 'dice',
    route: '/(app)/tools/dice',
    accentColor: '#c9a84c',
  },
  {
    title: 'Reference (SRD)',
    description: 'Search spells, monsters, and magic items from the D&D 5e SRD.',
    icon: 'book',
    route: '/(app)/tools/reference',
    accentColor: '#8B5CF6',
  },
]

export default function ToolsIndexScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders

  return (
    <ScrollView
      style={[styles.fill, { backgroundColor: c.bg }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: c.gem, fontFamily: theme.fonts.heading.family }]}>Tools</Text>
      <Text style={[styles.subtitle, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Utilities for every adventurer.</Text>

      <View style={styles.list}>
        {TOOLS.map((tool) => (
          <TouchableOpacity
            key={tool.route}
            style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}
            onPress={() => router.push(tool.route as any)}
            activeOpacity={0.75}
          >
            <View style={styles.cardBody}>
              <View style={styles.row}>
                <View
                  style={[
                    styles.iconWrap,
                    {
                      backgroundColor: `${tool.accentColor}18`,
                      borderColor: `${tool.accentColor}44`,
                    },
                  ]}
                >
                  <Ionicons name={tool.icon} size={28} color={tool.accentColor} />
                </View>

                <View style={styles.textWrap}>
                  <Text style={[styles.cardTitle, { color: tool.accentColor, fontFamily: theme.fonts.body.family }]}>{tool.title}</Text>
                  <Text style={[styles.cardDesc, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>{tool.description}</Text>
                </View>

                <Ionicons name="chevron-forward" size={20} color={c.textFaint} />
              </View>
            </View>

            <View style={[styles.bottomAccent, { backgroundColor: `${tool.accentColor}30` }]} />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrollContent: { padding: SPACING.xl, paddingBottom: SPACING.xxxl },
  title: { fontSize: 26, fontWeight: '800', marginBottom: SPACING.xs },
  subtitle: { fontSize: 12, marginBottom: SPACING.xl },
  list: { gap: SPACING.md },
  card: { borderWidth: 1, overflow: 'hidden' },
  cardBody: { padding: SPACING.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  textWrap: { flex: 1, gap: 3 },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  cardDesc: { fontSize: 12, lineHeight: 18 },
  bottomAccent: { height: 2, width: '100%' },
})
