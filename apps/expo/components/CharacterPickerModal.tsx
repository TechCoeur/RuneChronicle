import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  ActivityIndicator,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useMyCharacters } from '@runechronicle/api'
import type { Character } from '@runechronicle/types'

interface Props {
  currentCharacterId: string | null
  onSelect: (characterId: string | null) => void
  onClose: () => void
  isPending?: boolean
}

export function CharacterPickerModal({ currentCharacterId, onSelect, onClose, isPending }: Props) {
  const { data: characters, isLoading } = useMyCharacters()

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity className="flex-1 bg-black/70" activeOpacity={1} onPress={onClose} />
      <View className="bg-[#1a0a2e] rounded-t-2xl px-5 pt-5 pb-8 border-t border-parchment/20" style={{ maxHeight: '70%' }}>
        <View className="w-10 h-1 rounded-full bg-parchment/20 self-center mb-5" />
        <Text className="text-parchment text-xl font-bold mb-1">Choose Your Character</Text>
        <Text className="text-parchment/50 text-sm mb-5">Select the character you're playing in this campaign.</Text>

        {isLoading ? (
          <View className="py-10 items-center"><ActivityIndicator color="#c9a84c" /></View>
        ) : !characters || characters.length === 0 ? (
          <View className="py-10 items-center gap-3">
            <Ionicons name="people-outline" size={40} color="rgba(245,230,200,0.2)" />
            <Text className="text-parchment/50 text-sm text-center">No characters yet. Create one from the Characters tab.</Text>
          </View>
        ) : (
          <FlatList
            data={characters}
            keyExtractor={(item) => item.id}
            ItemSeparatorComponent={() => <View className="h-2" />}
            renderItem={({ item }: { item: Character }) => {
              const isSelected = item.id === currentCharacterId
              return (
                <TouchableOpacity
                  className={`rounded-xl px-4 py-3 border flex-row items-center justify-between ${isSelected ? 'bg-gold/10 border-gold/40' : 'bg-white/5 border-parchment/10'}`}
                  onPress={() => onSelect(item.id)}
                  disabled={isPending}
                >
                  <View className="flex-1 mr-3">
                    <Text className={`font-semibold text-sm ${isSelected ? 'text-gold' : 'text-parchment'}`} numberOfLines={1}>{item.name}</Text>
                    <Text className="text-parchment/50 text-xs mt-0.5" numberOfLines={1}>
                      {[item.type === 'pc' ? `Level ${item.level}` : 'NPC', item.race, item.class].filter(Boolean).join(' · ')}
                    </Text>
                  </View>
                  {isSelected && <Ionicons name="checkmark-circle" size={20} color="#c9a84c" />}
                </TouchableOpacity>
              )
            }}
            ListFooterComponent={
              currentCharacterId ? (
                <TouchableOpacity
                  className="mt-3 rounded-xl px-4 py-3 border border-parchment/10 items-center"
                  style={{ backgroundColor: 'rgba(239,68,68,0.06)' }}
                  onPress={() => onSelect(null)}
                  disabled={isPending}
                >
                  <Text className="text-red-400 text-sm font-medium">Remove Character Assignment</Text>
                </TouchableOpacity>
              ) : null
            }
          />
        )}

        {isPending && (
          <View className="absolute inset-0 items-center justify-center bg-black/30 rounded-t-2xl">
            <ActivityIndicator color="#c9a84c" />
          </View>
        )}
      </View>
    </Modal>
  )
}
