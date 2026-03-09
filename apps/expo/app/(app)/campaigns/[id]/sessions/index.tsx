import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSessions } from '@runechronicle/api'
import type { Session, SessionStatus } from '@runechronicle/types'

const STATUS_COLORS: Record<SessionStatus, string> = {
  planned: '#F59E0B',
  completed: '#10B981',
  cancelled: '#6B7280',
}

const STATUS_LABELS: Record<SessionStatus, string> = {
  planned: 'Planned',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

function StatusBadge({ status }: { status: SessionStatus }) {
  return (
    <View
      style={{ backgroundColor: STATUS_COLORS[status] + '33' }}
      className="rounded-full px-2 py-0.5"
    >
      <Text style={{ color: STATUS_COLORS[status] }} className="text-xs font-medium">
        {STATUS_LABELS[status]}
      </Text>
    </View>
  )
}

function SessionRow({ session, campaignId }: { session: Session; campaignId: string }) {
  const date = session.scheduled_at
    ? new Date(session.scheduled_at).toLocaleDateString()
    : session.played_at
    ? new Date(session.played_at).toLocaleDateString()
    : null

  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-3"
      onPress={() =>
        router.push(`/(app)/campaigns/${campaignId}/sessions/${session.id}`)
      }
    >
      <View className="flex-row items-start justify-between mb-1">
        <View className="flex-row items-center gap-2 flex-1 mr-3">
          {session.session_number != null && (
            <Text className="text-gold text-sm font-bold">#{session.session_number}</Text>
          )}
          <Text className="text-parchment font-semibold flex-1" numberOfLines={1}>
            {session.title ?? 'Untitled Session'}
          </Text>
        </View>
        <StatusBadge status={session.status} />
      </View>
      {date && (
        <Text className="text-parchment/60 text-xs mt-1">{date}</Text>
      )}
    </TouchableOpacity>
  )
}

export default function SessionsListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: sessions, isLoading } = useSessions(id)

  const sorted = sessions
    ? [...sessions].sort((a, b) => (b.session_number ?? 0) - (a.session_number ?? 0))
    : []

  return (
    <View className="flex-1 bg-[#0f0520]">
      {/* Header */}
      <View className="px-5 pt-5 pb-4 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-parchment text-lg font-bold">Sessions</Text>
        <TouchableOpacity
          onPress={() => router.push(`/(app)/campaigns/${id}/sessions/new`)}
        >
          <Ionicons name="add-circle-outline" size={26} color="#c9a84c" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#c9a84c" />
        </View>
      ) : sorted.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Ionicons name="book-outline" size={48} color="rgba(245,230,200,0.2)" />
          <Text className="text-parchment/40 text-base mt-4 text-center">
            No sessions yet
          </Text>
          <Text className="text-parchment/25 text-sm mt-1 text-center">
            Tap + to record your first session
          </Text>
        </View>
      ) : (
        <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
          <View className="pb-8">
            {sorted.map((session) => (
              <SessionRow key={session.id} session={session} campaignId={id} />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  )
}
