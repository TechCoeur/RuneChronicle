import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useLocations, useFactions, useLoreEntries } from '@runechronicle/api'
import { SPACING } from '@/constants/designTokens'
import { useTheme } from '@/hooks/useTheme'

interface HubCardProps {
  title: string
  count: number | undefined
  icon: React.ComponentProps<typeof Ionicons>['name']
  onPress: () => void
  loading?: boolean
}

function HubCard({ title, count, icon, onPress, loading }: HubCardProps) {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  return (
    <TouchableOpacity
      style={[styles.hubCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}
      onPress={onPress}
    >
      <View style={styles.hubCardLeft}>
        <View style={[styles.hubIconWrap, { backgroundColor: c.primary + '22', borderRadius: b.md }]}>
          <Ionicons name={icon} size={22} color={c.primary} />
        </View>
        <View>
          <Text style={[styles.hubTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
            {title}
          </Text>
          {loading ? (
            <ActivityIndicator size="small" color={c.textFaint} />
          ) : (
            <Text style={[styles.hubCount, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              {count ?? 0} {count === 1 ? 'entry' : 'entries'}
            </Text>
          )}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={c.textFaint} />
    </TouchableOpacity>
  )
}

export default function WorldHubScreen() {
  const insets = useSafeAreaInsets()
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: locations, isLoading: loadingLoc } = useLocations(id)
  const { data: factions, isLoading: loadingFac } = useFactions(id)
  const { data: lore, isLoading: loadingLore } = useLoreEntries(id)

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      <ScrollView
        style={styles.fill}
        contentContainerStyle={[styles.container, { paddingTop: insets.top + SPACING.sm }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.topBar}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.crumb, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              Campaigns {'>'} World
            </Text>
            <Text style={[styles.pageTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
              World Building
            </Text>
            <Text style={[styles.pageSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              Explore the lore, places, and factions of your campaign.
            </Text>
          </View>
        </View>

        {/* Hub cards */}
        <View style={styles.cardsSection}>
          <HubCard
            title="Locations"
            count={locations?.length}
            icon="location-outline"
            loading={loadingLoc}
            onPress={() => router.push(`/(app)/campaigns/${id}/world/locations`)}
          />
          <HubCard
            title="Factions"
            count={factions?.length}
            icon="people-outline"
            loading={loadingFac}
            onPress={() => router.push(`/(app)/campaigns/${id}/world/factions`)}
          />
          <HubCard
            title="Lore Entries"
            count={lore?.length}
            icon="library-outline"
            loading={loadingLore}
            onPress={() => router.push(`/(app)/campaigns/${id}/world/lore`)}
          />
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  container: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl, gap: SPACING.md },
  topBar: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  crumb: { fontSize: 12 },
  pageTitle: { fontSize: 30, fontWeight: '900' },
  pageSub: { fontSize: 14, marginTop: 2 },
  cardsSection: { gap: SPACING.md },
  hubCard: {
    borderWidth: 1,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hubCardLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  hubIconWrap: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  hubTitle: { fontSize: 16, fontWeight: '700' },
  hubCount: { fontSize: 13, marginTop: 2 },
})
