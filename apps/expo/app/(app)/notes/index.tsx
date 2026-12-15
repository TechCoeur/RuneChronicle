import { useMemo, useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCampaigns, useNotes } from '@runechronicle/api'
import { useTheme } from '@/hooks/useTheme'
import { OptionPickerModal } from '@/components/OptionPickerModal'
import {
  WorkspacePage,
  PageHeading,
  Surface,
  ActionButton,
  SearchField,
  FilterChips,
  StateMessage,
} from '@/components/workspace/WorkspaceUI'
export default function NotesScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const {
    data: campaigns = [],
    isLoading: loadingCampaigns,
    error: campaignError,
    refetch: reloadCampaigns,
  } = useCampaigns()
  const [campaignId, setCampaignId] = useState('')
  const [search, setSearch] = useState('')
  const [tag, setTag] = useState('all')
  const [picker, setPicker] = useState(false)
  const active =
    campaigns.find((item) => item.id === campaignId) ??
    campaigns.find((item) => item.status === 'active') ??
    campaigns[0]
  const {
    data: notes = [],
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useNotes(active?.id ?? '')
  const tags = useMemo(
    () => [...new Set(notes.flatMap((note) => note.tags))].sort(),
    [notes],
  )
  const filtered = useMemo(
    () =>
      notes
        .filter(
          (note) =>
            (tag === 'all' || note.tags.includes(tag)) &&
            [note.title, note.content]
              .join(' ')
              .toLowerCase()
              .includes(search.trim().toLowerCase()),
        )
        .sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
    [notes, tag, search],
  )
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
        eyebrow="Keep the story alive"
        title="Notes & Journal"
        description="The clues, places, and moments your party shouldn't forget."
        action={
          active && (
            <ActionButton
              label="New Note"
              icon="add"
              onPress={() =>
                router.push(`/(app)/campaigns/${active.id}/notes/new`)
              }
            />
          )
        }
      />
      {!!active && (
        <View style={{ alignSelf: 'flex-start', maxWidth: '100%' }}>
          <ActionButton
            label={`Campaign: ${active.name}`}
            icon="chevron-down"
            variant="secondary"
            onPress={() => setPicker(true)}
          />
        </View>
      )}
      {loadingCampaigns ? (
        <ActivityIndicator color={c.accent} />
      ) : campaignError ? (
        <Surface>
          <StateMessage
            icon="cloud-offline-outline"
            title="Your campaigns couldn't be loaded"
            description="Please try again to open your journals."
            action={
              <ActionButton
                label="Try again"
                onPress={() => void reloadCampaigns()}
              />
            }
          />
        </Surface>
      ) : !active ? (
        <Surface>
          <StateMessage
            title="A place for every chapter"
            description="Create or join a campaign to start keeping notes."
            action={
              <ActionButton
                label="Create Campaign"
                icon="add"
                onPress={() => router.push('/(app)/campaigns/new')}
              />
            }
          />
        </Surface>
      ) : (
        <>
          <SearchField
            value={search}
            onChangeText={setSearch}
            placeholder="Search notes..."
          />
          <FilterChips
            value={tag}
            onChange={setTag}
            options={[
              { value: 'all', label: 'All notes', count: notes.length },
              ...tags.map((value) => ({ value, label: `#${value}` })),
            ]}
          />
          {isLoading ? (
            <ActivityIndicator color={c.accent} />
          ) : error ? (
            <Surface>
              <StateMessage
                icon="cloud-offline-outline"
                title="The journal couldn't be opened"
                description="Please try again in a moment."
                action={
                  <ActionButton
                    label="Try again"
                    onPress={() => void refetch()}
                  />
                }
              />
            </Surface>
          ) : filtered.length ? (
            <View style={{ gap: 14 }}>
              {filtered.map((note) => (
                <TouchableOpacity
                  key={note.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Open note ${note.title}`}
                  onPress={() =>
                    router.push(
                      `/(app)/campaigns/${active.id}/notes/${note.id}`,
                    )
                  }
                  activeOpacity={0.8}
                >
                  <Surface>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 12,
                      }}
                    >
                      <Ionicons
                        name="document-text-outline"
                        size={20}
                        color={c.accent}
                      />
                      <Text
                        style={{
                          flex: 1,
                          color: c.text,
                          fontSize: 17,
                          fontWeight: '600',
                        }}
                      >
                        {note.title}
                      </Text>
                      <Text style={{ color: c.textFaint, fontSize: 11 }}>
                        {new Date(note.updated_at).toLocaleDateString(
                          undefined,
                          { month: 'short', day: 'numeric' },
                        )}
                      </Text>
                    </View>
                    {!!note.content && (
                      <Text
                        style={{
                          color: c.textMuted,
                          fontSize: 13,
                          lineHeight: 22,
                        }}
                        numberOfLines={2}
                      >
                        {note.content}
                      </Text>
                    )}
                    <View
                      style={{
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        gap: 10,
                      }}
                    >
                      {note.tags.map((value) => (
                        <Text
                          key={value}
                          style={{ color: c.accent, fontSize: 11 }}
                        >
                          #{value}
                        </Text>
                      ))}
                      <Text style={{ color: c.textFaint, fontSize: 11 }}>
                        {note.is_shared
                          ? 'Shared with your party'
                          : 'Private note'}
                      </Text>
                    </View>
                  </Surface>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <Surface>
              <StateMessage
                icon="document-text-outline"
                title={
                  search || tag !== 'all' ? 'No matching notes' : 'A clean page'
                }
                description={
                  search || tag !== 'all'
                    ? 'Try another search or tag to find your entry.'
                    : 'Capture a clue, remember a character, or write down what happened at the table.'
                }
                action={
                  search || tag !== 'all' ? (
                    <ActionButton
                      label="Clear filters"
                      variant="secondary"
                      onPress={() => {
                        setSearch('')
                        setTag('all')
                      }}
                    />
                  ) : (
                    <ActionButton
                      label="Write your first note"
                      icon="create-outline"
                      onPress={() =>
                        router.push(`/(app)/campaigns/${active.id}/notes/new`)
                      }
                    />
                  )
                }
              />
            </Surface>
          )}
        </>
      )}
      <OptionPickerModal
        visible={picker}
        title="Choose a campaign"
        options={campaigns.map((item) => ({
          value: item.id,
          label: item.name,
          subtitle: item.status,
        }))}
        selected={active?.id}
        onSelect={(id) => {
          setCampaignId(id)
          setTag('all')
          setSearch('')
        }}
        onClose={() => setPicker(false)}
      />
    </WorkspacePage>
  )
}
