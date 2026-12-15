import { useMemo, useState } from 'react'
import {
  View,
  Text,
  ActivityIndicator,
  RefreshControl,
  useWindowDimensions,
} from 'react-native'
import { router } from 'expo-router'
import {
  useCampaigns,
  useMyInvitations,
  useAcceptInvitation,
  useDeclineInvitation,
} from '@runechronicle/api'
import { useTheme } from '@/hooks/useTheme'
import { CampaignTile } from '@/components/workspace/CampaignTile'
import { OptionPickerModal } from '@/components/OptionPickerModal'
import {
  WorkspacePage,
  PageHeading,
  Surface,
  ActionButton,
  SearchField,
  FilterChips,
  StateMessage,
  SectionHeading,
} from '@/components/workspace/WorkspaceUI'
const STATUSES = ['all', 'active', 'draft', 'paused', 'ended', 'archived']
const SORTS = [
  { value: 'recent', label: 'Recently updated' },
  { value: 'name', label: 'Name A–Z' },
]
export default function CampaignListScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const { width } = useWindowDimensions()
  const {
    data: campaigns = [],
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useCampaigns()
  const { data: invitations = [] } = useMyInvitations()
  const accept = useAcceptInvitation()
  const decline = useDeclineInvitation()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState('recent')
  const [showSort, setShowSort] = useState(false)
  const [invitationError, setInvitationError] = useState('')
  const filtered = useMemo(
    () =>
      campaigns
        .filter(
          (item) =>
            (status === 'all' || item.status === status) &&
            [
              item.name,
              item.description,
              item.dungeon_master?.display_name,
              item.dungeon_master?.username,
            ]
              .join(' ')
              .toLowerCase()
              .includes(search.trim().toLowerCase()),
        )
        .sort((a, b) =>
          sort === 'name'
            ? a.name.localeCompare(b.name)
            : b.updated_at.localeCompare(a.updated_at),
        ),
    [campaigns, search, status, sort],
  )
  const columns = width >= 1400 ? 3 : width >= 700 ? 2 : 1
  async function respond(token: string, accepting: boolean) {
    setInvitationError('')
    try {
      await (accepting ? accept : decline).mutateAsync({ token })
      if (accepting) void refetch()
    } catch (err) {
      setInvitationError((err as Error).message)
    }
  }
  return (
    <WorkspacePage
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={refetch}
          tintColor={c.accent}
        />
      }
    >
      <PageHeading
        eyebrow="Your worlds"
        title="Campaigns"
        description="Gather your party. Keep every chapter in one place."
        action={
          <ActionButton
            label="New Campaign"
            icon="add"
            onPress={() => router.push('/(app)/campaigns/new')}
          />
        }
      />
      {invitations.length > 0 && (
        <Surface>
          <SectionHeading
            title="Your party is calling"
            description="Campaign invitations waiting for you."
          />
          {invitations.map((invite) => (
            <View
              key={invite.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <View style={{ flex: 1, minWidth: 160 }}>
                <Text
                  style={{ color: c.text, fontWeight: '600', fontSize: 14 }}
                >
                  {campaigns.find((item) => item.id === invite.campaign_id)
                    ?.name ?? 'Campaign invitation'}
                </Text>
                <Text
                  style={{ color: c.textMuted, fontSize: 12, marginTop: 4 }}
                >
                  Join as {invite.role}
                </Text>
              </View>
              <ActionButton
                label="Accept invitation"
                small
                busy={accept.isPending}
                disabled={decline.isPending}
                onPress={() => void respond(invite.token, true)}
              />
              <ActionButton
                label="Decline invitation"
                variant="quiet"
                small
                disabled={accept.isPending || decline.isPending}
                onPress={() => void respond(invite.token, false)}
              />
            </View>
          ))}
          {invitationError && (
            <Text accessibilityRole="alert" style={{ color: c.danger }}>
              {invitationError}
            </Text>
          )}
        </Surface>
      )}
      <View style={{ gap: 16 }}>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <View style={{ flex: 1, minWidth: 220 }}>
            <SearchField
              value={search}
              onChangeText={setSearch}
              placeholder="Search campaigns..."
            />
          </View>
          <ActionButton
            label={`Sort: ${SORTS.find((item) => item.value === sort)?.label}`}
            icon="swap-vertical-outline"
            variant="secondary"
            onPress={() => setShowSort(true)}
          />
        </View>
        <FilterChips
          value={status}
          onChange={setStatus}
          options={STATUSES.map((value) => ({
            value,
            label:
              value === 'all'
                ? 'All campaigns'
                : value[0].toUpperCase() + value.slice(1),
            count:
              value === 'all'
                ? campaigns.length
                : campaigns.filter((item) => item.status === value).length,
          }))}
        />
      </View>
      {isLoading ? (
        <ActivityIndicator
          accessibilityLabel="Loading campaigns"
          color={c.accent}
        />
      ) : error ? (
        <Surface>
          <StateMessage
            icon="cloud-offline-outline"
            title="Your worlds are out of reach"
            description="We couldn't load your campaigns. Try again in a moment."
            action={
              <ActionButton label="Try again" onPress={() => void refetch()} />
            }
          />
        </Surface>
      ) : filtered.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
          {filtered.map((campaign) => (
            <View
              key={campaign.id}
              style={{
                width: columns === 3 ? '31.8%' : columns === 2 ? '48%' : '100%',
              }}
            >
              <CampaignTile
                campaign={campaign}
                onPress={() => router.push(`/(app)/campaigns/${campaign.id}`)}
              />
            </View>
          ))}
        </View>
      ) : (
        <Surface>
          <StateMessage
            title={
              campaigns.length
                ? 'No matching campaigns'
                : 'Every legend starts somewhere'
            }
            description={
              campaigns.length
                ? 'Try another name or status to find your world.'
                : 'Create your first campaign, or accept an invitation from your game master.'
            }
            action={
              campaigns.length ? (
                <ActionButton
                  label="Clear filters"
                  variant="secondary"
                  onPress={() => {
                    setSearch('')
                    setStatus('all')
                  }}
                />
              ) : (
                <ActionButton
                  label="Create your first campaign"
                  icon="add"
                  onPress={() => router.push('/(app)/campaigns/new')}
                />
              )
            }
          />
        </Surface>
      )}
      <OptionPickerModal
        visible={showSort}
        title="Sort campaigns"
        options={SORTS}
        selected={sort}
        onSelect={setSort}
        onClose={() => setShowSort(false)}
        searchable={false}
      />
    </WorkspacePage>
  )
}
