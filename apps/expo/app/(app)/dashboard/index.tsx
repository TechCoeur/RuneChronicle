import { useMemo, useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  useWindowDimensions,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import {
  useCampaigns,
  useMyCharacters,
  useSessions,
  useNotes,
  useCampaignMembers,
  useEncounters,
  useCombatants,
} from '@runechronicle/api'
import { useAuthContext } from '@/components/AuthProvider'
import { useTheme } from '@/hooks/useTheme'
import { BrandMark } from '@/components/BrandMark'
import { CampaignTile } from '@/components/workspace/CampaignTile'
import { QuickRoll } from '@/components/workspace/QuickRoll'
import {
  WorkspacePage,
  PageHeading,
  Surface,
  ActionButton,
  SectionHeading,
  SearchField,
  StateMessage,
  StatusPill,
  type IconName,
} from '@/components/workspace/WorkspaceUI'

function relativeDate(value: string) {
  const days = Math.floor((Date.now() - new Date(value).getTime()) / 86400000)
  return days <= 0
    ? 'Today'
    : days === 1
      ? 'Yesterday'
      : new Date(value).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        })
}
export default function DashboardScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const { width } = useWindowDimensions()
  const wide = width >= 1180
  const { profile } = useAuthContext()
  const { data: campaigns = [], isLoading, error, refetch } = useCampaigns()
  const { data: characters = [] } = useMyCharacters()
  const active =
    campaigns.find((campaign) => campaign.status === 'active') ??
    campaigns.find((campaign) => campaign.status === 'draft') ??
    campaigns[0]
  const { data: sessions = [] } = useSessions(active?.id ?? '')
  const { data: notes = [] } = useNotes(active?.id ?? '')
  const { data: members = [] } = useCampaignMembers(active?.id ?? '')
  const { data: encounters = [] } = useEncounters(active?.id ?? '')
  const encounter = encounters.find((item) => item.status === 'active')
  const { data: combatants = [] } = useCombatants(encounter?.id ?? '')
  const next = [...sessions]
    .filter(
      (session) =>
        session.status === 'planned' &&
        (!session.scheduled_at ||
          new Date(session.scheduled_at).getTime() >= Date.now()),
    )
    .sort((a, b) =>
      (a.scheduled_at ?? 'z').localeCompare(b.scheduled_at ?? 'z'),
    )[0]
  const [search, setSearch] = useState('')
  const results = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (query.length < 2) return []
    return [
      ...campaigns
        .filter((item) => item.name.toLowerCase().includes(query))
        .map((item) => ({
          id: item.id,
          title: item.name,
          type: 'Campaign',
          route: `/(app)/campaigns/${item.id}`,
        })),
      ...characters
        .filter((item) => item.name.toLowerCase().includes(query))
        .map((item) => ({
          id: item.id,
          title: item.name,
          type: 'Character',
          route: `/(app)/characters/${item.id}`,
        })),
      ...sessions
        .filter((item) => item.title?.toLowerCase().includes(query))
        .map((item) => ({
          id: item.id,
          title: item.title ?? 'Untitled session',
          type: 'Session',
          route: `/(app)/campaigns/${active?.id}/sessions/${item.id}`,
        })),
      ...notes
        .filter((item) =>
          [item.title, item.content].join(' ').toLowerCase().includes(query),
        )
        .map((item) => ({
          id: item.id,
          title: item.title,
          type: 'Note',
          route: `/(app)/campaigns/${active?.id}/notes/${item.id}`,
        })),
    ].slice(0, 6)
  }, [search, campaigns, characters, sessions, notes, active?.id])
  const activity = [
    ...notes.map((note) => ({
      id: note.id,
      title: note.title,
      kind: 'Journal note',
      date: note.updated_at,
      icon: 'document-text-outline' as IconName,
      route: `/(app)/campaigns/${active?.id}/notes/${note.id}`,
    })),
    ...sessions.map((session) => ({
      id: session.id,
      title: session.title ?? 'Untitled session',
      kind: 'Session',
      date: session.updated_at,
      icon: 'calendar-outline' as IconName,
      route: `/(app)/campaigns/${active?.id}/sessions/${session.id}`,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4)
  const actions: { label: string; icon: IconName; route: string }[] = [
    {
      label: 'Create Character',
      icon: 'person-add-outline',
      route: '/(app)/characters/new',
    },
    {
      label: 'Add Note',
      icon: 'create-outline',
      route: active
        ? `/(app)/campaigns/${active.id}/notes/new`
        : '/(app)/notes',
    },
    { label: 'Start Combat', icon: 'shield-outline', route: '/(app)/combat' },
    { label: 'Roll Dice', icon: 'dice-outline', route: '/(app)/tools/dice' },
  ]
  return (
    <WorkspacePage>
      <PageHeading
        eyebrow={`Welcome back${profile?.display_name ? `, ${profile.display_name.split(' ')[0]}` : ', adventurer'}`}
        title="Your next chapter awaits."
        description="Pick up the story. Bring your table together."
        action={
          <ActionButton
            label="New Campaign"
            icon="add"
            onPress={() => router.push('/(app)/campaigns/new')}
          />
        }
      />
      <View style={{ maxWidth: 540, width: '100%', gap: 10 }}>
        <SearchField
          value={search}
          onChangeText={setSearch}
          placeholder="Search anything..."
          label="Search campaigns, characters, sessions, and notes"
        />
        {search.trim().length >= 2 && (
          <Surface style={{ padding: 8 }}>
            {results.length ? (
              results.map((item) => (
                <TouchableOpacity
                  key={item.type + item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${item.type.toLowerCase()} ${item.title}`}
                  onPress={() => {
                    setSearch('')
                    router.push(item.route as never)
                  }}
                  style={s.result}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{ color: c.text, fontSize: 13, fontWeight: '600' }}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={{ color: c.textFaint, fontSize: 11, marginTop: 3 }}
                    >
                      {item.type}
                    </Text>
                  </View>
                  <Ionicons name="arrow-forward" size={16} color={c.accent} />
                </TouchableOpacity>
              ))
            ) : (
              <Text style={{ color: c.textMuted, padding: 10, fontSize: 13 }}>
                No matching campaigns, characters, sessions, or notes.
              </Text>
            )}
          </Surface>
        )}
      </View>
      {error && (
        <Surface>
          <Text style={{ color: c.danger }}>
            Your campaigns could not be loaded.
          </Text>
          <ActionButton
            label="Try again"
            variant="secondary"
            onPress={() => void refetch()}
          />
        </Surface>
      )}
      <View style={[s.columns, !wide && { flexDirection: 'column' }]}>
        <View style={[s.main, !wide && { flex: undefined, width: '100%' }]}>
          <View
            style={[
              s.hero,
              { backgroundColor: c.panel, borderColor: c.border + '99' },
            ]}
          >
            {active?.image_url && (
              <Image
                source={{ uri: active.image_url }}
                style={[StyleSheet.absoluteFillObject, { opacity: 0.12 }]}
                resizeMode="cover"
              />
            )}
            <View style={s.heroRune} pointerEvents="none">
              <BrandMark size={180} color={c.goldMid} facetColor={c.accent} />
            </View>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}
            >
              <Text style={[s.eyebrow, { color: c.goldMid }]}>
                {active ? 'CONTINUE YOUR ADVENTURE' : 'THE FIRST PAGE IS YOURS'}
              </Text>
              {active && <StatusPill status={active.status} />}
            </View>
            <Text
              style={[
                s.heroTitle,
                { color: c.text, fontFamily: theme.fonts.display.family },
              ]}
              numberOfLines={2}
            >
              {isLoading
                ? 'Opening your chronicle…'
                : (active?.name ?? 'A world waiting to be written.')}
            </Text>
            <Text
              style={{
                color: c.textMuted,
                fontSize: 14,
                lineHeight: 23,
                maxWidth: 470,
              }}
              numberOfLines={2}
            >
              {active?.description ||
                'Start a campaign, gather your party, and give your next adventure a place to call home.'}
            </Text>
            <View style={s.heroMeta}>
              {active ? (
                <>
                  <Meta
                    icon="people-outline"
                    label={`${members.length} party ${members.length === 1 ? 'member' : 'members'}`}
                  />
                  <Meta
                    icon="calendar-outline"
                    label={`${sessions.length} ${sessions.length === 1 ? 'session' : 'sessions'}`}
                  />
                  <Meta
                    icon="document-text-outline"
                    label={`${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`}
                  />
                </>
              ) : (
                <Meta
                  icon="sparkles-outline"
                  label="Your worlds. Your characters. Your legends."
                />
              )}
            </View>
            <View style={s.actions}>
              <ActionButton
                label={active ? 'Resume Campaign' : 'Create Campaign'}
                icon="arrow-forward"
                onPress={() =>
                  router.push(
                    active
                      ? `/(app)/campaigns/${active.id}`
                      : '/(app)/campaigns/new',
                  )
                }
              />
              {active && (
                <ActionButton
                  label="Open journal"
                  icon="document-text-outline"
                  variant="secondary"
                  onPress={() =>
                    router.push(`/(app)/campaigns/${active.id}/notes`)
                  }
                />
              )}
            </View>
          </View>
          <View style={s.quickActions}>
            {actions.map((action) => (
              <TouchableOpacity
                key={action.label}
                accessibilityRole="button"
                accessibilityLabel={action.label}
                onPress={() => router.push(action.route as never)}
                style={[
                  s.quickAction,
                  {
                    backgroundColor: c.surface,
                    borderColor: c.border + '88',
                    width: wide ? '23%' : '47%',
                  },
                ]}
              >
                <Ionicons name={action.icon} size={20} color={c.accent} />
                <Text
                  style={{
                    color: c.textMuted,
                    fontSize: 12,
                    fontWeight: '500',
                  }}
                >
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ gap: 16 }}>
            <SectionHeading
              title="Your worlds"
              description="Every campaign has a story worth keeping."
              action="All campaigns"
              onPress={() => router.push('/(app)/campaigns')}
            />
            {campaigns.length ? (
              <View style={s.tiles}>
                {campaigns.slice(0, wide ? 2 : 3).map((campaign) => (
                  <View
                    key={campaign.id}
                    style={{ width: wide ? '48%' : '100%' }}
                  >
                    <CampaignTile
                      campaign={campaign}
                      onPress={() =>
                        router.push(`/(app)/campaigns/${campaign.id}`)
                      }
                    />
                  </View>
                ))}
              </View>
            ) : (
              !isLoading && (
                <Surface>
                  <StateMessage
                    title="Your chronicle starts here"
                    description="Create your first campaign or use an invitation to join your friends."
                    action={
                      <ActionButton
                        label="Create your first campaign"
                        icon="add"
                        onPress={() => router.push('/(app)/campaigns/new')}
                      />
                    }
                  />
                </Surface>
              )
            )}
          </View>
          <Surface>
            <SectionHeading
              title="Recent chapters"
              description={active?.name ?? 'Your campaign journal'}
              action={active ? 'Open notes' : undefined}
              onPress={() =>
                active && router.push(`/(app)/campaigns/${active.id}/notes`)
              }
            />
            {activity.length ? (
              activity.map((item) => (
                <TouchableOpacity
                  key={item.kind + item.id}
                  onPress={() => router.push(item.route as never)}
                  style={[s.activity, { borderTopColor: c.border + '55' }]}
                >
                  <View
                    style={[
                      s.activityIcon,
                      { backgroundColor: c.primary + '16' },
                    ]}
                  >
                    <Ionicons name={item.icon} size={17} color={c.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{ color: c.text, fontSize: 13, fontWeight: '500' }}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={{ color: c.textFaint, fontSize: 11, marginTop: 4 }}
                    >
                      {item.kind}
                    </Text>
                  </View>
                  <Text style={{ color: c.textFaint, fontSize: 11 }}>
                    {relativeDate(item.date)}
                  </Text>
                </TouchableOpacity>
              ))
            ) : (
              <Text
                style={{ color: c.textMuted, fontSize: 13, lineHeight: 22 }}
              >
                A clean page. Your session notes and journal entries will appear
                here as the adventure unfolds.
              </Text>
            )}
          </Surface>
        </View>
        <View style={[s.rail, !wide && { width: '100%' }]}>
          <Surface>
            <SectionHeading
              title="Next at the table"
              description="Make room for the next chapter."
            />
            <View
              style={[
                s.sessionDate,
                { backgroundColor: c.panel, borderColor: c.border + '66' },
              ]}
            >
              <Ionicons name="calendar-outline" size={24} color={c.goldMid} />
              <View style={{ flex: 1 }}>
                <Text
                  style={{ color: c.text, fontSize: 14, fontWeight: '600' }}
                >
                  {next?.scheduled_at
                    ? new Date(next.scheduled_at).toLocaleDateString(
                        undefined,
                        { month: 'long', day: 'numeric' },
                      )
                    : 'No date set'}
                </Text>
                <Text
                  style={{ color: c.textMuted, fontSize: 12, marginTop: 5 }}
                >
                  {next?.scheduled_at
                    ? new Date(next.scheduled_at).toLocaleTimeString(
                        undefined,
                        { hour: 'numeric', minute: '2-digit' },
                      )
                    : 'Something to look forward to.'}
                </Text>
              </View>
            </View>
            <Text style={{ color: c.text, fontSize: 14, fontWeight: '600' }}>
              {next?.title ?? 'Plan your next session'}
            </Text>
            <Text style={{ color: c.textMuted, fontSize: 12, lineHeight: 20 }}>
              {next
                ? active?.name
                : 'Set a date and give your party something to gather around.'}
            </Text>
            {active && (
              <ActionButton
                label={next ? 'View session' : 'Plan a session'}
                icon="calendar-outline"
                variant="secondary"
                onPress={() =>
                  router.push(
                    next
                      ? `/(app)/campaigns/${active.id}/sessions/${next.id}`
                      : `/(app)/campaigns/${active.id}/sessions/new`,
                  )
                }
              />
            )}
          </Surface>
          <QuickRoll />
          <Surface>
            <SectionHeading
              title="Your adventurers"
              action="All characters"
              onPress={() => router.push('/(app)/characters')}
            />
            {characters
              .filter((character) => character.is_alive)
              .slice(0, 3)
              .map((character) => (
                <TouchableOpacity
                  key={character.id}
                  accessibilityRole="button"
                  accessibilityLabel={`View ${character.name}`}
                  onPress={() =>
                    router.push(`/(app)/characters/${character.id}`)
                  }
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <View
                    style={[
                      s.activityIcon,
                      { backgroundColor: c.primary + '22' },
                    ]}
                  >
                    <Text
                      style={{
                        color: c.accent,
                        fontFamily: theme.fonts.heading.family,
                      }}
                    >
                      {character.name[0]}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{ color: c.text, fontSize: 13, fontWeight: '600' }}
                    >
                      {character.name}
                    </Text>
                    <Text
                      style={{ color: c.textFaint, fontSize: 11, marginTop: 4 }}
                    >
                      Level {character.level} ·{' '}
                      {character.class || 'Adventurer'}
                    </Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={14}
                    color={c.textFaint}
                  />
                </TouchableOpacity>
              ))}
            {!characters.length && (
              <Text
                style={{ color: c.textMuted, fontSize: 13, lineHeight: 20 }}
              >
                The party is waiting. Create a character to begin their story.
              </Text>
            )}
          </Surface>
          {encounter && (
            <Surface>
              <SectionHeading
                title="Combat in progress"
                action="Open encounter"
                onPress={() =>
                  router.push(
                    `/(app)/campaigns/${active?.id}/combat/${encounter.id}`,
                  )
                }
              />
              <Text style={{ color: c.text, fontSize: 14, fontWeight: '600' }}>
                {encounter.name}
              </Text>
              {combatants.slice(0, 3).map((combatant) => (
                <View
                  key={combatant.id}
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <Text style={{ color: c.textMuted, fontSize: 12 }}>
                    {combatant.name}
                  </Text>
                  <Text style={{ color: c.text, fontSize: 12 }}>
                    {combatant.hp_current} / {combatant.hp_max} HP
                  </Text>
                </View>
              ))}
            </Surface>
          )}
        </View>
      </View>
    </WorkspacePage>
  )
}
function Meta({ icon, label }: { icon: IconName; label: string }) {
  const { theme } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Ionicons name={icon} size={13} color={theme.colors.textFaint} />
      <Text style={{ color: theme.colors.textMuted, fontSize: 11 }}>
        {label}
      </Text>
    </View>
  )
}
const s = StyleSheet.create({
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 24 },
  main: { flex: 1, minWidth: 0, gap: 26 },
  rail: { width: 300, gap: 20 },
  hero: {
    padding: 26,
    borderWidth: 1,
    borderRadius: 16,
    gap: 17,
    overflow: 'hidden',
    minHeight: 300,
  },
  heroRune: { position: 'absolute', right: -26, top: 10, opacity: 0.1 },
  eyebrow: { fontSize: 9, fontWeight: '600', letterSpacing: 1.7 },
  heroTitle: { fontSize: 31, lineHeight: 42, maxWidth: 500 },
  heroMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 15 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  quickAction: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 10,
    minHeight: 78,
  },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 18 },
  activity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  activityIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionDate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
  },
  result: { flexDirection: 'row', alignItems: 'center', padding: 10, gap: 10 },
})
