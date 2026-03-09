import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSession } from '@runechronicle/api'
import type { SessionStatus } from '@runechronicle/types'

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
      className="rounded-full px-3 py-1 self-start"
    >
      <Text style={{ color: STATUS_COLORS[status] }} className="text-xs font-semibold">
        {STATUS_LABELS[status]}
      </Text>
    </View>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-4">
      <Text className="text-parchment/50 text-xs font-medium uppercase tracking-wider mb-2">
        {label}
      </Text>
      {children}
    </View>
  )
}

export default function SessionDetailScreen() {
  const { id, sessionId } = useLocalSearchParams<{ id: string; sessionId: string }>()
  const { data: session, isLoading } = useSession(sessionId)

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center">
        <ActivityIndicator color="#c9a84c" />
      </View>
    )
  }

  if (!session) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center px-8">
        <Text className="text-parchment/60 text-base text-center">Session not found.</Text>
      </View>
    )
  }

  const date = session.scheduled_at
    ? new Date(session.scheduled_at).toLocaleDateString()
    : session.played_at
    ? new Date(session.played_at).toLocaleDateString()
    : null

  return (
    <ScrollView className="flex-1 bg-[#0f0520]" showsVerticalScrollIndicator={false}>
      {/* Top bar */}
      <View className="px-5 pt-5 pb-4 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push(`/(app)/campaigns/${id}/sessions/${sessionId}/edit`)}
        >
          <Ionicons name="pencil-outline" size={22} color="#c9a84c" />
        </TouchableOpacity>
      </View>

      <View className="px-5 pb-8">
        {/* Title & number */}
        <View className="mb-3">
          {session.session_number != null && (
            <Text className="text-gold text-sm font-semibold mb-1">
              Session #{session.session_number}
            </Text>
          )}
          <Text className="text-parchment text-2xl font-bold mb-3">
            {session.title ?? 'Untitled Session'}
          </Text>
          <StatusBadge status={session.status} />
        </View>

        {/* Date */}
        {date && (
          <Section label="Date">
            <Text className="text-parchment text-base">{date}</Text>
          </Section>
        )}

        {/* Summary */}
        <Section label="Summary">
          {session.summary ? (
            <Text className="text-parchment text-base leading-relaxed">{session.summary}</Text>
          ) : (
            <Text className="text-parchment/40 text-sm italic">No summary written yet.</Text>
          )}
        </Section>

        {/* DM Notes */}
        <View className="bg-amber-500/10 rounded-xl p-4 border border-amber-500/20 mb-4">
          <View className="flex-row items-center gap-2 mb-2">
            <Text className="text-amber-400 text-xs font-medium uppercase tracking-wider">
              DM Notes
            </Text>
            <View className="bg-amber-500/20 rounded px-1.5 py-0.5">
              <Text className="text-amber-400 text-xs">Private</Text>
            </View>
          </View>
          {session.dm_notes ? (
            <Text className="text-parchment text-base leading-relaxed">{session.dm_notes}</Text>
          ) : (
            <Text className="text-parchment/40 text-sm italic">No DM notes for this session.</Text>
          )}
        </View>

        {/* XP */}
        <Section label="XP Awarded">
          <Text className="text-gold text-xl font-bold">
            {session.xp_awarded.toLocaleString()} XP
          </Text>
        </Section>
      </View>
    </ScrollView>
  )
}
