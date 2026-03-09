import { View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import {
  useCampaign,
  useDeleteCampaign,
  useUpdateCampaignStatus,
  useAuth,
} from '@runechronicle/api'
import { CAMPAIGN_STATUS_TRANSITIONS, CAMPAIGN_STATUS_LABELS } from '@runechronicle/types'
import type { CampaignStatus } from '@runechronicle/types'
import { StatusBadge } from '@/components/StatusBadge'
import { StatusActionBar } from '@/components/StatusActionBar'

const STATUS_ACTION_LABELS: Partial<Record<CampaignStatus, string>> = {
  active: 'Start Campaign',
  paused: 'Pause',
  ended: 'End Campaign',
  archived: 'Archive',
}

export default function CampaignDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: campaign, isLoading } = useCampaign(id)
  const { session } = useAuth()
  const updateStatus = useUpdateCampaignStatus()
  const deleteCampaign = useDeleteCampaign()

  const isOwner =
    campaign?.created_by === session?.user?.id ||
    campaign?.dungeon_master_id === session?.user?.id

  function handleDelete() {
    Alert.alert(
      'Delete Campaign',
      `Are you sure you want to delete "${campaign?.name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteCampaign.mutateAsync(id)
            router.replace('/(app)/campaigns')
          },
        },
      ]
    )
  }

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center">
        <ActivityIndicator color="#c9a84c" />
      </View>
    )
  }

  if (!campaign) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center">
        <Text className="text-parchment/60">Campaign not found.</Text>
      </View>
    )
  }

  const nextStatuses = CAMPAIGN_STATUS_TRANSITIONS[campaign.status as CampaignStatus]

  return (
    <ScrollView className="flex-1 bg-[#0f0520]">
      {/* Header section */}
      <View className="bg-ink px-5 pt-5 pb-6">
        <View className="flex-row items-start justify-between mb-3">
          <TouchableOpacity onPress={() => router.back()}>
            <Text className="text-gold text-sm">← Back</Text>
          </TouchableOpacity>
          {isOwner && (
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => router.push(`/(app)/campaigns/${id}/edit`)}
              >
                <Ionicons name="pencil" size={20} color="#c9a84c" />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDelete}>
                <Ionicons name="trash" size={20} color="#EF4444" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        <Text className="text-parchment text-2xl font-bold mb-2">{campaign.name}</Text>
        <StatusBadge status={campaign.status} />

        {campaign.description ? (
          <Text className="text-parchment/60 text-sm mt-3 leading-relaxed">
            {campaign.description}
          </Text>
        ) : null}
      </View>

      {/* Info cards */}
      <View className="p-5 gap-4">
        {/* Dungeon Master */}
        <View className="bg-white/5 rounded-xl p-4 border border-parchment/10">
          <Text className="text-parchment/50 text-xs font-medium uppercase tracking-wider mb-1">
            Dungeon Master
          </Text>
          <Text className="text-parchment text-base font-medium">
            {campaign.dungeon_master?.display_name ?? campaign.dungeon_master?.username ?? '—'}
          </Text>
        </View>

        {/* Dates */}
        {campaign.started_at && (
          <View className="bg-white/5 rounded-xl p-4 border border-parchment/10">
            <Text className="text-parchment/50 text-xs font-medium uppercase tracking-wider mb-1">
              Started
            </Text>
            <Text className="text-parchment text-base">
              {new Date(campaign.started_at).toLocaleDateString()}
            </Text>
          </View>
        )}

        {/* Members button */}
        <TouchableOpacity
          className="bg-white/5 rounded-xl p-4 border border-parchment/10 flex-row items-center justify-between"
          onPress={() => router.push(`/(app)/campaigns/${id}/members`)}
        >
          <View>
            <Text className="text-parchment/50 text-xs font-medium uppercase tracking-wider mb-1">
              Party Members
            </Text>
            <Text className="text-parchment text-base">View & manage members</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="rgba(245,230,200,0.4)" />
        </TouchableOpacity>

        {/* Feature navigation cards */}
        <View className="mt-2">
          <Text className="text-parchment/50 text-xs font-medium uppercase tracking-wider mb-3">
            Campaign Content
          </Text>

          {[
            { label: 'Characters', subtitle: 'PCs, NPCs & relationships', icon: 'people', path: 'characters' },
            { label: 'Sessions', subtitle: 'Session logs & history', icon: 'calendar', path: 'sessions' },
            { label: 'Quests', subtitle: 'Active & completed quests', icon: 'flag', path: 'quests' },
            { label: 'World & Lore', subtitle: 'Locations, factions & lore', icon: 'earth', path: 'world' },
            { label: 'Maps', subtitle: 'World, regional & dungeon maps', icon: 'map', path: 'maps' },
            { label: 'Notes', subtitle: 'DM & shared campaign notes', icon: 'document-text', path: 'notes' },
            { label: 'Combat', subtitle: 'Encounters & initiative tracker', icon: 'flash', path: 'combat' },
          ].map(({ label, subtitle, icon, path }) => (
            <TouchableOpacity
              key={path}
              className="bg-white/5 rounded-xl p-4 border border-parchment/10 flex-row items-center justify-between mb-3"
              onPress={() => router.push(`/(app)/campaigns/${id}/${path}`)}
            >
              <View className="flex-row items-center flex-1">
                <View className="w-9 h-9 rounded-lg bg-gold/10 items-center justify-center mr-3">
                  <Ionicons name={icon as any} size={18} color="#c9a84c" />
                </View>
                <View className="flex-1">
                  <Text className="text-parchment text-base font-medium">{label}</Text>
                  <Text className="text-parchment/50 text-xs mt-0.5">{subtitle}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color="rgba(245,230,200,0.4)" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Status actions */}
        {isOwner && nextStatuses.length > 0 && (
          <StatusActionBar
            campaign={campaign}
            onStatusChange={(status) => updateStatus.mutate({ id, status })}
            loading={updateStatus.isPending}
          />
        )}
      </View>
    </ScrollView>
  )
}
