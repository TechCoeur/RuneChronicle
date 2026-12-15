import { useMemo, useState } from 'react'
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  RefreshControl,
  useWindowDimensions,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useDeleteCharacter, useMyCharacters } from '@runechronicle/api'
import type { CharacterWithPlayer } from '@runechronicle/types'
import { useAuthContext } from '@/components/AuthProvider'
import { useTheme } from '@/hooks/useTheme'
import { generateCharacterAvatarUrl } from '@/utils/avatar'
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
const SORTS = [
  { value: 'recent', label: 'Recently updated' },
  { value: 'name', label: 'Name A–Z' },
  { value: 'level', label: 'Highest level' },
]
const TYPES = [
  { value: 'all', label: 'All types' },
  { value: 'pc', label: 'Player characters' },
  { value: 'npc', label: 'Non-player characters' },
]
export default function CharactersScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const { width } = useWindowDimensions()
  const { session } = useAuthContext()
  const userId = session?.user.id
  const {
    data: characters = [],
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useMyCharacters()
  const deleteCharacter = useDeleteCharacter()
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('mine')
  const [sort, setSort] = useState('recent')
  const [type, setType] = useState('all')
  const [picker, setPicker] = useState<'sort' | 'type' | null>(null)
  const tabCharacters = useMemo(
    () =>
      characters.filter((item) =>
        tab === 'archived'
          ? !item.is_alive
          : item.is_alive &&
            (tab === 'shared'
              ? item.created_by !== userId && item.player_id === userId
              : !userId ||
                item.created_by === userId ||
                item.player_id === userId),
      ),
    [characters, tab, userId],
  )
  const filtered = useMemo(
    () =>
      tabCharacters
        .filter(
          (item) =>
            (type === 'all' || item.type === type) &&
            [item.name, item.class, item.race, item.background]
              .join(' ')
              .toLowerCase()
              .includes(search.trim().toLowerCase()),
        )
        .sort((a, b) =>
          sort === 'name'
            ? a.name.localeCompare(b.name)
            : sort === 'level'
              ? b.level - a.level
              : b.updated_at.localeCompare(a.updated_at),
        ),
    [tabCharacters, search, type, sort],
  )
  const columns = width >= 1400 ? 3 : width >= 700 ? 2 : 1
  function handleDelete(item: CharacterWithPlayer) {
    async function run() {
      try {
        await deleteCharacter.mutateAsync({
          id: item.id,
          campaignId: item.campaign_id,
        })
      } catch (err) {
        Alert.alert('Unable to delete character', (err as Error).message)
      }
    }
    const message = `Delete "${item.name}"? This cannot be undone.`
    if (Platform.OS === 'web') {
      const confirm = (
        globalThis as typeof globalThis & {
          confirm?: (message: string) => boolean
        }
      ).confirm
      if (confirm?.(message)) void run()
      return
    }
    Alert.alert('Delete character', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void run() },
    ])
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
        eyebrow="The people in your stories"
        title="Characters"
        description="From their first roll to their greatest adventure."
        action={
          <ActionButton
            label="Create Character"
            icon="person-add-outline"
            onPress={() => router.push('/(app)/characters/new')}
          />
        }
      />
      <FilterChips
        options={[
          { value: 'mine', label: 'My Characters' },
          { value: 'shared', label: 'Shared With Me' },
          { value: 'archived', label: 'Archived' },
        ]}
        value={tab}
        onChange={setTab}
      />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <View style={{ flex: 1, minWidth: 220 }}>
          <SearchField
            value={search}
            onChangeText={setSearch}
            placeholder="Search my characters..."
          />
        </View>
        <ActionButton
          label={TYPES.find((item) => item.value === type)!.label}
          icon="funnel-outline"
          variant="secondary"
          onPress={() => setPicker('type')}
        />
        <ActionButton
          label={`Sort: ${SORTS.find((item) => item.value === sort)!.label}`}
          icon="swap-vertical-outline"
          variant="secondary"
          onPress={() => setPicker('sort')}
        />
      </View>
      <Text
        accessibilityLiveRegion="polite"
        style={{ color: c.textFaint, fontSize: 12 }}
      >
        {filtered.length} {filtered.length === 1 ? 'character' : 'characters'}
        {tab === 'archived'
          ? ' in your archive'
          : ' ready for their next chapter'}
      </Text>
      {isLoading ? (
        <ActivityIndicator
          accessibilityLabel="Loading characters"
          color={c.accent}
        />
      ) : error ? (
        <Surface>
          <StateMessage
            icon="cloud-offline-outline"
            title="Your party is out of reach"
            description="We couldn't load your characters. Please try again."
            action={
              <ActionButton label="Try again" onPress={() => void refetch()} />
            }
          />
        </Surface>
      ) : filtered.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
          {filtered.map((character) => {
            const ratio = Math.max(
              0,
              Math.min(1, character.hp_current / Math.max(1, character.hp_max)),
            )
            return (
              <View
                key={character.id}
                style={{
                  width:
                    columns === 3 ? '31.8%' : columns === 2 ? '48%' : '100%',
                }}
              >
                <Surface style={{ height: '100%', padding: 20 }}>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Open character ${character.name}`}
                    onPress={() =>
                      router.push(`/(app)/characters/${character.id}`)
                    }
                    style={{ gap: 20 }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 14,
                      }}
                    >
                      <Image
                        source={{
                          uri:
                            character.image_url ||
                            generateCharacterAvatarUrl(character),
                        }}
                        style={{
                          width: 60,
                          height: 60,
                          borderRadius: 16,
                          backgroundColor: c.panelAlt,
                        }}
                      />
                      <View style={{ flex: 1, gap: 5 }}>
                        <Text
                          style={{
                            color: c.text,
                            fontSize: 18,
                            fontWeight: '600',
                          }}
                          numberOfLines={2}
                        >
                          {character.name}
                        </Text>
                        <Text style={{ color: c.accent, fontSize: 12 }}>
                          Level {character.level} ·{' '}
                          {character.class || 'Adventurer'}
                        </Text>
                        <Text style={{ color: c.textFaint, fontSize: 12 }}>
                          {character.race || 'Race unassigned'} ·{' '}
                          {character.type.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    <View style={{ gap: 8 }}>
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                        }}
                      >
                        <Text style={{ color: c.textMuted, fontSize: 12 }}>
                          Hit points
                        </Text>
                        <Text
                          style={{
                            color: c.text,
                            fontSize: 12,
                            fontWeight: '600',
                          }}
                        >
                          {character.hp_current} / {character.hp_max}
                        </Text>
                      </View>
                      <View
                        style={{
                          height: 5,
                          backgroundColor: c.panelAlt,
                          borderRadius: 3,
                        }}
                      >
                        <View
                          style={{
                            width: `${ratio * 100}%`,
                            height: 5,
                            borderRadius: 3,
                            backgroundColor:
                              ratio <= 0.25 ? c.danger : c.success,
                          }}
                        />
                      </View>
                    </View>
                  </TouchableOpacity>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderTopWidth: 1,
                      borderTopColor: c.border + '66',
                      paddingTop: 12,
                    }}
                  >
                    <ActionButton
                      label="View sheet"
                      icon="arrow-forward"
                      variant="quiet"
                      small
                      onPress={() =>
                        router.push(`/(app)/characters/${character.id}`)
                      }
                    />
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={`Edit ${character.name}`}
                        onPress={() =>
                          router.push(`/(app)/characters/${character.id}/edit`)
                        }
                        style={{ padding: 10 }}
                      >
                        <Ionicons
                          name="create-outline"
                          size={17}
                          color={c.textMuted}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={`Delete ${character.name}`}
                        disabled={deleteCharacter.isPending}
                        onPress={() => handleDelete(character)}
                        style={{ padding: 10 }}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={16}
                          color={c.textFaint}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                </Surface>
              </View>
            )
          })}
        </View>
      ) : (
        <Surface>
          <StateMessage
            icon="people-outline"
            title={
              search || type !== 'all'
                ? 'No matching characters'
                : tab === 'shared'
                  ? 'Adventures are better together'
                  : tab === 'archived'
                    ? 'An empty archive'
                    : 'Who will you become?'
            }
            description={
              search || type !== 'all'
                ? 'Try another name, class, race, or character type.'
                : tab === 'shared'
                  ? 'Characters shared with you by another creator will appear here.'
                  : tab === 'archived'
                    ? 'Characters marked as no longer alive will appear here.'
                    : 'Create your first character and give your next story its hero.'
            }
            action={
              search || type !== 'all' ? (
                <ActionButton
                  label="Clear filters"
                  variant="secondary"
                  onPress={() => {
                    setSearch('')
                    setType('all')
                  }}
                />
              ) : tab === 'mine' ? (
                <ActionButton
                  label="Create your first character"
                  icon="add"
                  onPress={() => router.push('/(app)/characters/new')}
                />
              ) : undefined
            }
          />
        </Surface>
      )}
      <OptionPickerModal
        visible={picker !== null}
        title={picker === 'sort' ? 'Sort characters' : 'Character type'}
        options={picker === 'sort' ? SORTS : TYPES}
        selected={picker === 'sort' ? sort : type}
        onSelect={picker === 'sort' ? setSort : setType}
        onClose={() => setPicker(null)}
        searchable={false}
      />
    </WorkspacePage>
  )
}
