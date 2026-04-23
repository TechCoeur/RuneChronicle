import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useMagicItem } from '@runechronicle/api'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

const RARITY_COLORS: Record<string, string> = {
  common: '#9CA3AF',
  uncommon: '#10B981',
  rare: '#3B82F6',
  'very rare': '#8B5CF6',
  legendary: '#F59E0B',
  artifact: '#EF4444',
}

function getRarityColor(rarity: string): string {
  return RARITY_COLORS[rarity?.toLowerCase()] ?? '#9CA3AF'
}

function Badge({ label, color }: { label: string; color: string }) {
  const { theme } = useTheme()
  const b = theme.borders
  return (
    <View style={[styles.badge, { backgroundColor: `${color}20`, borderColor: `${color}55`, borderRadius: b.full }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  )
}

export default function MagicItemDetailScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { data: item, isLoading } = useMagicItem(slug)

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.goldMid} />
      </View>
    )
  }

  if (!item) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <Text style={[styles.emptyText, { color: c.textMuted }]}>Item not found.</Text>
        <TouchableOpacity onPress={() => router.back()}><Text style={[styles.backText, { color: c.goldMid }]}>Back</Text></TouchableOpacity>
      </View>
    )
  }

  const rarityColor = getRarityColor(item.rarity)
  const requiresAttunement =
    typeof item.requires_attunement === 'string'
      ? item.requires_attunement.toLowerCase() !== 'no' &&
        item.requires_attunement.toLowerCase() !== 'false' &&
        item.requires_attunement !== ''
      : !!item.requires_attunement

  return (
    <ScrollView
      style={[styles.fill, { backgroundColor: c.bg }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Text style={[styles.backText, { color: c.goldMid }]}>Back</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: `${rarityColor}20`, borderColor: `${rarityColor}55`, borderRadius: b.md }]}>
          <Ionicons name="diamond" size={26} color={rarityColor} />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{item.name}</Text>
          <Text style={[styles.subtitle, { color: c.textMuted }]}>{item.type}</Text>
        </View>
      </View>

      <View style={styles.badges}>
        {item.rarity && <Badge label={item.rarity} color={rarityColor} />}
        {requiresAttunement && <Badge label="Requires Attunement" color={c.goldMid} />}
      </View>

      <View style={[styles.divider, { backgroundColor: c.border }]} />
      <Text style={[styles.description, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>{item.desc}</Text>

      <View style={[styles.metaCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}>
        {item.type && (
          <View style={styles.metaRow}>
            <Text style={[styles.metaLabel, { color: c.textMuted }]}>Type</Text>
            <Text style={[styles.metaValue, { color: c.text }]}>{item.type}</Text>
          </View>
        )}
        <View style={styles.metaRow}>
          <Text style={[styles.metaLabel, { color: c.textMuted }]}>Attunement</Text>
          <Text style={[styles.metaValue, { color: c.text }]}>
            {requiresAttunement
              ? typeof item.requires_attunement === 'string' && item.requires_attunement.length > 3
                ? item.requires_attunement
                : 'Required'
              : 'Not required'}
          </Text>
        </View>
      </View>

      {!!item.document__title && (
        <Text style={[styles.source, { color: c.textFaint }]}>Source: {item.document__title}</Text>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrollContent: { padding: SPACING.xl, paddingBottom: SPACING.xxxl },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl, gap: SPACING.sm },
  emptyText: { fontSize: 14 },
  backButton: { marginBottom: SPACING.lg },
  backText: { fontSize: 12, fontWeight: '600', letterSpacing: 0.4 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md, marginBottom: SPACING.md },
  iconWrap: { width: 56, height: 56, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1 },
  title: { fontSize: 28, fontWeight: '800', lineHeight: 34, marginBottom: 2 },
  subtitle: { fontSize: 13, textTransform: 'capitalize' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.lg },
  badge: { paddingHorizontal: SPACING.md, paddingVertical: 5, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
  divider: { height: 1, marginBottom: SPACING.lg },
  description: { fontSize: 14, lineHeight: 22, marginBottom: SPACING.lg },
  metaCard: { borderWidth: 1, padding: SPACING.md, gap: SPACING.sm, marginBottom: SPACING.lg },
  metaRow: { flexDirection: 'row', alignItems: 'flex-start' },
  metaLabel: { width: 110, fontSize: 12, fontWeight: '600' },
  metaValue: { flex: 1, fontSize: 13, textTransform: 'capitalize' },
  source: { fontSize: 11 },
})
