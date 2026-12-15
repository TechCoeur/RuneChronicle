import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCampaigns } from '@runechronicle/api'
import { useTheme } from '@/hooks/useTheme'
import {
  WorkspacePage,
  PageHeading,
  Surface,
  SectionHeading,
  StatusPill,
  StateMessage,
  ActionButton,
} from '@/components/workspace/WorkspaceUI'
const ORDER = { active: 0, draft: 1, paused: 2, ended: 3, archived: 4 }
export default function CombatHubScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const { data: campaigns = [], isLoading, error, refetch } = useCampaigns()
  const sorted = [...campaigns].sort(
    (a, b) => ORDER[a.status] - ORDER[b.status],
  )
  return (
    <WorkspacePage>
      <PageHeading
        eyebrow="At the table"
        title="Combat"
        description="Keep the initiative moving. Give every turn its moment."
      />
      <View style={{ maxWidth: 900, width: '100%', gap: 18 }}>
        <SectionHeading
          title="Choose your battlefield"
          description="Open a campaign to create or resume an encounter."
        />
        {isLoading ? (
          <ActivityIndicator color={c.accent} />
        ) : error ? (
          <Surface>
            <StateMessage
              icon="cloud-offline-outline"
              title="Your campaigns couldn't be loaded"
              description="Try again to open your encounters."
              action={
                <ActionButton
                  label="Try again"
                  onPress={() => void refetch()}
                />
              }
            />
          </Surface>
        ) : sorted.length ? (
          sorted.map((campaign) => (
            <TouchableOpacity
              key={campaign.id}
              accessibilityRole="button"
              accessibilityLabel={`Open encounters for ${campaign.name}`}
              onPress={() =>
                router.push(`/(app)/campaigns/${campaign.id}/combat`)
              }
              activeOpacity={0.8}
            >
              <Surface style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: c.primary + '20',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="shield-outline" size={22} color={c.accent} />
                </View>
                <View style={{ flex: 1, gap: 7 }}>
                  <Text
                    style={{ color: c.text, fontSize: 17, fontWeight: '600' }}
                  >
                    {campaign.name}
                  </Text>
                  <StatusPill status={campaign.status} />
                </View>
                <Ionicons name="arrow-forward" size={18} color={c.accent} />
              </Surface>
            </TouchableOpacity>
          ))
        ) : (
          <Surface>
            <StateMessage
              icon="shield-outline"
              title="Every battle needs a story"
              description="Create or join a campaign to start tracking encounters."
              action={
                <ActionButton
                  label="New Campaign"
                  icon="add"
                  onPress={() => router.push('/(app)/campaigns/new')}
                />
              }
            />
          </Surface>
        )}
      </View>
    </WorkspacePage>
  )
}
