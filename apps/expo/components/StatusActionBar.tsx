import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native'
import { CAMPAIGN_STATUS_TRANSITIONS } from '@runechronicle/types'
import type { CampaignStatus, CampaignWithDM } from '@runechronicle/types'

const ACTION_CONFIG: Record<
  CampaignStatus,
  { label: string; style: 'primary' | 'danger' | 'secondary' }
> = {
  draft: { label: 'Start Campaign', style: 'primary' },
  active: { label: 'Resume', style: 'primary' },    // used when transitioning FROM paused
  paused: { label: 'Pause', style: 'secondary' },   // used when transitioning FROM active
  ended: { label: 'End Campaign', style: 'danger' },
  archived: { label: 'Archive', style: 'secondary' },
}

const ACTION_LABELS: Partial<Record<`${CampaignStatus}->${CampaignStatus}`, string>> = {
  'draft->active': 'Start Campaign',
  'active->paused': 'Pause',
  'active->ended': 'End Campaign',
  'paused->active': 'Resume',
  'paused->ended': 'End Campaign',
  'ended->archived': 'Archive',
}

const ACTION_STYLES: Partial<Record<`${CampaignStatus}->${CampaignStatus}`, 'primary' | 'danger' | 'secondary'>> = {
  'draft->active': 'primary',
  'active->paused': 'secondary',
  'active->ended': 'danger',
  'paused->active': 'primary',
  'paused->ended': 'danger',
  'ended->archived': 'secondary',
}

interface Props {
  campaign: CampaignWithDM
  onStatusChange: (status: CampaignStatus) => void
  loading?: boolean
}

export function StatusActionBar({ campaign, onStatusChange, loading }: Props) {
  const nextStatuses = CAMPAIGN_STATUS_TRANSITIONS[campaign.status]

  if (nextStatuses.length === 0) return null

  return (
    <View className="bg-white/5 rounded-xl p-4 border border-parchment/10 gap-2">
      <Text className="text-parchment/50 text-xs font-medium uppercase tracking-wider mb-1">
        Actions
      </Text>
      <View className="gap-2">
        {nextStatuses.map((next) => {
          const key = `${campaign.status}->${next}` as `${CampaignStatus}->${CampaignStatus}`
          const label = ACTION_LABELS[key] ?? next
          const style = ACTION_STYLES[key] ?? 'primary'

          return (
            <TouchableOpacity
              key={next}
              className={`rounded-lg py-3 items-center ${
                loading
                  ? 'opacity-50 bg-white/10'
                  : style === 'primary'
                  ? 'bg-gold'
                  : style === 'danger'
                  ? 'bg-red-500/20 border border-red-500/50'
                  : 'bg-white/10 border border-parchment/20'
              }`}
              onPress={() => onStatusChange(next)}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator
                  color={style === 'primary' ? '#1a0a2e' : '#f5e6c8'}
                  size="small"
                />
              ) : (
                <Text
                  className={`font-semibold text-sm ${
                    style === 'primary'
                      ? 'text-ink'
                      : style === 'danger'
                      ? 'text-red-400'
                      : 'text-parchment'
                  }`}
                >
                  {label}
                </Text>
              )}
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}
