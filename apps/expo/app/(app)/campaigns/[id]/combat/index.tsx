import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Alert } from 'react-native'
import { useDeleteEncounter, useEncounters } from '@runechronicle/api'
import type { Encounter, EncounterStatus } from '@runechronicle/types'
import { useUserRole } from '@/hooks/useUserRole'

const STATUS_COLORS: Record<EncounterStatus, string> = {
  planned: '#F59E0B',
  active: '#10B981',
  completed: '#6B7280',
}

const STATUS_LABELS: Record<EncounterStatus, string> = {
  planned: 'Planned',
  active: 'Active',
  completed: 'Completed',
}

function EncounterStatusBadge({ status }: { status: EncounterStatus }) {
  const color = STATUS_COLORS[status]
  return (
    <View
      className="flex-row items-center gap-1 rounded-full px-2 py-0.5 self-start"
      style={{ backgroundColor: `${color}22`, borderWidth: 1, borderColor: `${color}66` }}
    >
      <View className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
      <Text className="text-xs font-medium" style={{ color }}>
        {STATUS_LABELS[status]}
      </Text>
    </View>
  )
}

function EncounterRow({
  item,
  campaignId,
  onDelete,
  isDM,
}: {
  item: Encounter
  campaignId: string
  onDelete: (item: Encounter) => void
  isDM: boolean
}) {
  return (
    <View className="bg-white/5 rounded-xl p-4 border border-parchment/10">
      <TouchableOpacity
        className="flex-row items-center justify-between"
        onPress={() =>
          router.push(`/(app)/campaigns/${campaignId}/combat/${item.id}`)
        }
        activeOpacity={0.7}
      >
        <View className="flex-1 gap-1.5">
          <Text className="text-parchment font-semibold text-base" numberOfLines={1}>
            {item.name}
          </Text>
          <View className="flex-row items-center gap-2">
            <EncounterStatusBadge status={item.status} />
            {item.status !== 'planned' && (
              <Text className="text-parchment/50 text-xs">Round {item.round}</Text>
            )}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color="rgba(245,230,200,0.4)" />
      </TouchableOpacity>
      {isDM && (
        <View className="mt-3 flex-row gap-2">
          <TouchableOpacity
            className="flex-1 h-9 border border-parchment/20 rounded-lg items-center justify-center flex-row gap-1.5"
            onPress={() => router.push(`/(app)/campaigns/${campaignId}/combat/${item.id}/edit`)}
          >
            <Ionicons name="create-outline" size={14} color="rgba(245,230,200,0.8)" />
            <Text className="text-parchment/80 text-xs font-semibold">Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 h-9 border border-red-500/40 rounded-lg items-center justify-center flex-row gap-1.5"
            onPress={() => onDelete(item)}
          >
            <Ionicons name="trash-outline" size={14} color="#ef4444" />
            <Text className="text-red-400 text-xs font-semibold">Delete</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  )
}

export default function CombatIndexScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: encounters, isLoading } = useEncounters(id)
  const deleteEncounter = useDeleteEncounter()
  const { isDM } = useUserRole(id)

  function handleDelete(item: Encounter) {
    Alert.alert('Delete Encounter', `Delete "${item.name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteEncounter.mutateAsync({ id: item.id, campaignId: id })
          } catch (err) {
            Alert.alert('Error', (err as Error).message)
          }
        },
      },
    ])
  }

  return (
    <View className="flex-1">
      {/* Header */}
      <View className="px-5 pt-5 pb-4 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        {isDM && (
          <TouchableOpacity
            className="flex-row items-center gap-1.5 bg-gold/15 border border-gold/40 rounded-lg px-3 py-1.5"
            onPress={() => router.push(`/(app)/campaigns/${id}/combat/new`)}
          >
            <Ionicons name="add" size={16} color="#c9a84c" />
            <Text className="text-gold text-sm font-medium">New Encounter</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text className="text-parchment text-2xl font-bold px-5 mb-5">Combat Encounters</Text>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#c9a84c" />
        </View>
      ) : !encounters?.length ? (
        <View className="flex-1 items-center justify-center px-8 gap-3">
          <Ionicons name="shield-outline" size={48} color="rgba(245,230,200,0.2)" />
          <Text className="text-parchment/60 text-center">
            {isDM ? 'No encounters yet. Forge your first battle!' : 'No encounters have been started yet.'}
          </Text>
          {isDM && (
            <TouchableOpacity
              className="mt-2 bg-gold/15 border border-gold/40 rounded-lg px-5 py-2.5"
              onPress={() => router.push(`/(app)/campaigns/${id}/combat/new`)}
            >
              <Text className="text-gold font-medium">New Encounter</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={encounters}
          keyExtractor={(item) => item.id}
          contentContainerClassName="px-5 pb-8 gap-3"
          renderItem={({ item }) => (
            <EncounterRow item={item} campaignId={id} onDelete={handleDelete} isDM={isDM} />
          )}
        />
      )}
    </View>
  )
}
