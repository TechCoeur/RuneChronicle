import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { SESSION_STATUS_COLORS, SESSION_STATUS_LABELS } from '@runechronicle/types'
import type { Session } from '@runechronicle/types'

interface Props {
  session: Session
  onPress: () => void
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function SessionCard({ session, onPress }: Props) {
  const statusColor = SESSION_STATUS_COLORS[session.status]
  const statusLabel = SESSION_STATUS_LABELS[session.status]
  const dateStr = formatDate(session.played_at ?? session.scheduled_at)
  const sessionLabel = session.session_number != null
    ? `Session ${session.session_number}`
    : 'Session'

  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-3 active:bg-white/10"
      onPress={onPress}
    >
      <View className="flex-row items-start justify-between mb-1.5">
        <View className="flex-1 mr-3">
          <Text className="text-parchment/50 text-xs font-semibold uppercase tracking-wider mb-0.5">
            {sessionLabel}
          </Text>
          <Text className="text-parchment font-bold text-base" numberOfLines={1}>
            {session.title ?? sessionLabel}
          </Text>
        </View>

        <View
          className="rounded-full flex-row items-center gap-1 self-start px-2 py-0.5"
          style={{ backgroundColor: `${statusColor}22`, borderWidth: 1, borderColor: `${statusColor}66` }}
        >
          <View className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusColor }} />
          <Text className="text-xs font-medium" style={{ color: statusColor }}>
            {statusLabel}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center justify-between mt-1">
        <View className="flex-row items-center gap-1">
          {dateStr ? (
            <>
              <Ionicons name="calendar-outline" size={12} color="rgba(245,230,200,0.4)" />
              <Text className="text-parchment/40 text-xs">{dateStr}</Text>
            </>
          ) : null}
        </View>

        <View className="flex-row items-center gap-3">
          {session.xp_awarded > 0 ? (
            <View className="flex-row items-center gap-1">
              <Ionicons name="star-outline" size={11} color="rgba(201,168,76,0.7)" />
              <Text className="text-gold/70 text-xs font-medium">{session.xp_awarded} XP</Text>
            </View>
          ) : null}
          <Ionicons name="chevron-forward" size={14} color="rgba(245,230,200,0.3)" />
        </View>
      </View>
    </TouchableOpacity>
  )
}
