import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { CampaignNote } from '@runechronicle/types'

interface Props {
  note: CampaignNote
  onPress: () => void
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

export function NoteCard({ note, onPress }: Props) {
  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-3 active:bg-white/10"
      onPress={onPress}
    >
      <View className="flex-row items-start justify-between mb-1.5">
        <Text className="text-parchment font-bold text-base flex-1 mr-3" numberOfLines={1}>
          {note.title}
        </Text>
        {note.is_shared ? (
          <View
            className="self-start rounded-full px-2 py-0.5 flex-row items-center gap-1"
            style={{ backgroundColor: 'rgba(16,185,129,0.15)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.4)' }}
          >
            <Ionicons name="people-outline" size={10} color="#10B981" />
            <Text className="text-xs font-medium" style={{ color: '#10B981' }}>
              Shared
            </Text>
          </View>
        ) : null}
      </View>

      {note.content ? (
        <Text className="text-parchment/50 text-sm leading-relaxed mb-2" numberOfLines={2}>
          {note.content}
        </Text>
      ) : (
        <Text className="text-parchment/25 text-sm italic mb-2">No content.</Text>
      )}

      <View className="flex-row items-center justify-between mt-1">
        {note.tags && note.tags.length > 0 ? (
          <View className="flex-row flex-wrap gap-1 flex-1 mr-2">
            {note.tags.slice(0, 3).map((tag) => (
              <View
                key={tag}
                className="px-1.5 py-0.5 rounded-full"
                style={{ backgroundColor: 'rgba(245,230,200,0.06)', borderWidth: 1, borderColor: 'rgba(245,230,200,0.15)' }}
              >
                <Text className="text-parchment/40 text-xs">{tag}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View className="flex-1" />
        )}

        <Text className="text-parchment/30 text-xs">{formatDate(note.updated_at)}</Text>
      </View>
    </TouchableOpacity>
  )
}
