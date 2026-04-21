import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useMyCharacters } from '@runechronicle/api'
import { CharacterCard } from '@/components/CharacterCard'
import { EmptyState } from '@/components/EmptyState'

export default function MyCharactersScreen() {
  const { data: characters, isLoading } = useMyCharacters()

  return (
    <View className="flex-1 bg-[#0f0520]">
      <View className="px-5 pt-14 pb-4">
        <Text className="text-parchment text-2xl font-bold">My Characters</Text>
        <Text className="text-parchment/50 text-sm mt-1">
          Your roster — assign one per campaign
        </Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#c9a84c" />
        </View>
      ) : (
        <FlatList
          data={characters ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          ItemSeparatorComponent={() => <View className="h-3" />}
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

      <TouchableOpacity
        className="absolute bottom-8 right-6 w-14 h-14 rounded-full items-center justify-center shadow-lg"
        style={{ backgroundColor: '#c9a84c' }}
        onPress={() => router.push('/(app)/characters/new')}
      >
        <Ionicons name="add" size={28} color="#0f0520" />
      </TouchableOpacity>
    </View>
  )
}
