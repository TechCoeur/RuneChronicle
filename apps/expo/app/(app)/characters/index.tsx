import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native'
import { router } from 'expo-router'
import { useMyCharacters } from '@runechronicle/api'
import { CharacterCard } from '@/components/CharacterCard'
import { EmptyState } from '@/components/EmptyState'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

export default function MyCharactersScreen() {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const { data: characters, isLoading } = useMyCharacters()

  return (
    <View style={styles.flex}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: 56 }]}>
        <View>
          <Text style={[styles.screenTitle, { color: c.gem, fontFamily: theme.fonts.heading.family }]}>
            Characters
          </Text>
          <Text style={[styles.screenSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
            Your roster — assign one per campaign
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.newBtn, { backgroundColor: c.goldMid, borderRadius: b.full }]}
          onPress={() => router.push('/(app)/characters/new')}
          activeOpacity={0.8}
        >
          <Text style={[styles.newBtnText, { color: c.bg }]}>＋</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={c.goldMid} size="large" />
        </View>
      ) : (
        <FlatList
          data={characters ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <CharacterCard
              character={item}
              onPress={() => router.push(`/(app)/characters/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="people-outline"
              title="No Characters Yet"
              subtitle="Create your first character to use across campaigns."
              action={{
                label: 'Create Character',
                onPress: () => router.push('/(app)/characters/new'),
              }}
            />
          }
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  flex:        { flex: 1 },
  header:      { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md },
  screenTitle: { fontSize: 26, fontWeight: '800', letterSpacing: 1 },
  screenSub:   { fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', marginTop: 2 },
  newBtn:      { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  newBtnText:  { fontSize: 20, fontWeight: '300', lineHeight: 24 },
  loading:     { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list:        { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.xxxl },
})
