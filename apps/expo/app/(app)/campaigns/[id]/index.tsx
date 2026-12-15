import { BrandMark } from '@/components/BrandMark'
import { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity, Alert,
  ActivityIndicator, StyleSheet, Image,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  useCampaign, useDeleteCampaign, useUpdateCampaignStatus, useAuth,
  useCampaignMembers, useMemberCharacters, useAddMemberCharacter,
  useRemoveMemberCharacter, useSessions, useNotes,
} from '@runechronicle/api'
import { CAMPAIGN_STATUS_TRANSITIONS } from '@runechronicle/types'
import type { CampaignStatus, Character, Session, CampaignNote, CampaignMemberWithProfile } from '@runechronicle/types'
import { StatusActionBar } from '@/components/StatusActionBar'
import { CharacterPickerModal } from '@/components/CharacterPickerModal'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

type Tab = 'overview' | 'players' | 'sessions' | 'notes' | 'world'
const TABS: { key: Tab; label: string }[] = [
  { key: 'overview',  label: 'Overview' },
  { key: 'players',   label: 'Players' },
  { key: 'sessions',  label: 'Sessions' },
  { key: 'notes',     label: 'Notes' },
  { key: 'world',     label: 'World' },
]

function formatSessionTime(s: Session): string {
  if (s.scheduled_at) {
    const d = new Date(s.scheduled_at)
    const isToday = new Date().toDateString() === d.toDateString()
    if (isToday) return `Tonight, ${d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  }
  if (s.played_at) return new Date(s.played_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  return '—'
}

// ─── Tab content components ────────────────────────────────────────────────────

function OverviewTab({ id }: { id: string }) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const { data: campaign } = useCampaign(id)
  const { data: sessions } = useSessions(id)
  const { data: notes } = useNotes(id)

  const nextSession = (sessions ?? [])
    .filter((s: Session) => s.status === 'planned')
    .sort((a: Session, b: Session) => (a.scheduled_at ?? '').localeCompare(b.scheduled_at ?? ''))[0] ?? null

  const recentNotes = [...(notes ?? [])].sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 3)

  return (
    <ScrollView contentContainerStyle={[styles.tabContent, { paddingBottom: 80 }]} showsVerticalScrollIndicator={false}>
      {/* Hero image placeholder */}
      <View style={[styles.heroImage, { backgroundColor: c.panelAlt }]}>
        {campaign?.image_url ? (
          <Image source={{ uri: campaign.image_url }} style={styles.heroImageFill} />
        ) : (
          <BrandMark size={100} color={c.goldMid} facetColor={c.accent} />
        )}
      </View>

      {/* About */}
      {campaign?.description ? (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>About</Text>
          <Text style={[styles.aboutText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            {campaign.description}
          </Text>
        </View>
      ) : null}

      {/* Next session */}
      {nextSession && (
        <View style={styles.section}>
          <TouchableOpacity
            style={[styles.sessionCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}
            onPress={() => router.push(`/(app)/campaigns/${id}/sessions/${nextSession.id}`)}
            activeOpacity={0.8}
          >
            <View style={[styles.sessionIcon, { backgroundColor: c.primary + '22' }]}>
              <Ionicons name="calendar-outline" size={20} color={c.primary} />
            </View>
            <View style={styles.sessionInfo}>
              <Text style={[styles.sessionLabel, { color: c.textMuted }]}>Next Session</Text>
              <Text style={[styles.sessionTime, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
                {formatSessionTime(nextSession)}
              </Text>
              {nextSession.title && (
                <Text style={[styles.sessionTitle, { color: c.textMuted }]}>
                  {nextSession.title}
                </Text>
              )}
            </View>
            <Ionicons name="chevron-forward" size={18} color={c.textFaint} />
          </TouchableOpacity>
        </View>
      )}

      {/* Recent Notes */}
      {recentNotes.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Recent Notes</Text>
            <TouchableOpacity onPress={() => router.push(`/(app)/campaigns/${id}/notes`)}>
              <Text style={[styles.seeAll, { color: c.primary }]}>See All</Text>
            </TouchableOpacity>
          </View>
          {recentNotes.map((note: CampaignNote, i: number) => (
            <TouchableOpacity
              key={note.id}
              style={[styles.noteCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }, i > 0 && { marginTop: SPACING.sm }]}
              onPress={() => router.push(`/(app)/campaigns/${id}/notes/${note.id}`)}
              activeOpacity={0.8}
            >
              <View style={styles.noteCardRow}>
                <View style={[styles.noteIcon, { backgroundColor: c.primary + '18' }]}>
                  <Ionicons name="document-text-outline" size={14} color={c.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.noteTitle, { color: c.text }]} numberOfLines={1}>{note.title}</Text>
                  {note.content && <Text style={[styles.notePreview, { color: c.textMuted }]} numberOfLines={1}>{note.content}</Text>}
                </View>
                <Text style={[styles.noteDate, { color: c.textFaint }]}>
                  {new Date(note.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Campaign content links */}
      <View style={styles.section}>
        {[
          { label: 'Combat',    subtitle: 'Encounters & initiative', icon: 'flash' as const,         path: 'combat' },
          { label: 'Quests',    subtitle: 'Active & completed',      icon: 'flag' as const,           path: 'quests' },
          { label: 'Maps',      subtitle: 'World & dungeon maps',    icon: 'map' as const,            path: 'maps' },
        ].map(({ label, subtitle, icon, path }) => (
          <TouchableOpacity
            key={path}
            style={[styles.contentCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}
            onPress={() => router.push(`/(app)/campaigns/${id}/${path}`)}
            activeOpacity={0.7}
          >
            <View style={[styles.contentIcon, { backgroundColor: c.primary + '18' }]}>
              <Ionicons name={icon} size={18} color={c.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.contentLabel, { color: c.text }]}>{label}</Text>
              <Text style={[styles.contentSub, { color: c.textMuted }]}>{subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={c.textFaint} />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  )
}

function PlayersTab({ id }: { id: string }) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const { session } = useAuth()
  const { data: members } = useCampaignMembers(id)
  const { data: campaign } = useCampaign(id)
  const isOwner = campaign?.created_by === session?.user?.id || campaign?.dungeon_master_id === session?.user?.id
  const myMember = members?.find((m) => m.user_id === session?.user?.id)
  const { data: myCharacters = [] } = useMemberCharacters(myMember?.id)
  const addCharacter = useAddMemberCharacter()
  const removeCharacter = useRemoveMemberCharacter()
  const [pickerOpen, setPickerOpen] = useState(false)
  const isMutating = addCharacter.isPending || removeCharacter.isPending
  const selectedIds = myCharacters.map((c: Character) => c.id)

  async function handleToggle(characterId: string) {
    if (!myMember) return
    try {
      if (selectedIds.includes(characterId)) {
        await removeCharacter.mutateAsync({ memberId: myMember.id, characterId })
      } else {
        await addCharacter.mutateAsync({ memberId: myMember.id, characterId, campaignId: id })
      }
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  return (
    <ScrollView contentContainerStyle={[styles.tabContent, { paddingBottom: 80 }]} showsVerticalScrollIndicator={false}>
      {/* My Characters */}
      {myMember && (
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: c.text }]}>Your Characters</Text>
            <TouchableOpacity
              style={[styles.smallBtn, { backgroundColor: c.primary + '22', borderColor: c.primary + '55' }]}
              onPress={() => setPickerOpen(true)}
              disabled={isMutating}
            >
              <Ionicons name="add" size={14} color={c.primary} />
              <Text style={[styles.smallBtnText, { color: c.primary }]}>Add</Text>
            </TouchableOpacity>
          </View>
          {myCharacters.length === 0 ? (
            <TouchableOpacity
              style={[styles.emptyCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}
              onPress={() => setPickerOpen(true)}
            >
              <Ionicons name="person-add-outline" size={24} color={c.textFaint} />
              <Text style={[styles.emptyCardText, { color: c.textMuted }]}>No characters yet — tap to add</Text>
            </TouchableOpacity>
          ) : (
            myCharacters.map((char: Character) => (
              <View key={char.id} style={[styles.memberRow, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}>
                <View style={[styles.memberAvatar, { backgroundColor: c.primary + '22', borderColor: c.primary + '44' }]}>
                  <Text style={[styles.memberAvatarText, { color: c.primary }]}>{char.name.slice(0, 2).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.memberName, { color: c.text }]}>{char.name}</Text>
                  <Text style={[styles.memberSub, { color: c.textMuted }]}>{[char.race, char.class].filter(Boolean).join(' · ')}</Text>
                </View>
                <TouchableOpacity onPress={() => myMember && removeCharacter.mutate({ memberId: myMember.id, characterId: char.id })} disabled={isMutating}>
                  <Ionicons name="close-circle-outline" size={20} color={c.textFaint} />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      )}

      {/* All members */}
      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>Party Members</Text>
          {isOwner && (
            <TouchableOpacity onPress={() => router.push(`/(app)/campaigns/${id}/members`)}>
              <Text style={[styles.seeAll, { color: c.primary }]}>Manage</Text>
            </TouchableOpacity>
          )}
        </View>
        {(members ?? []).map((member: CampaignMemberWithProfile) => (
          <View key={member.id} style={[styles.memberRow, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}>
            <View style={[styles.memberAvatar, { backgroundColor: c.primary + '22', borderColor: c.primary + '44' }]}>
              <Text style={[styles.memberAvatarText, { color: c.primary }]}>
                {(member.profile?.display_name ?? member.profile?.username ?? '?').slice(0, 2).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.memberName, { color: c.text }]}>{member.profile?.display_name ?? member.profile?.username ?? 'Unknown'}</Text>
              <Text style={[styles.memberSub, { color: c.textMuted }]}>{member.role.replace('_', ' ')}</Text>
            </View>
          </View>
        ))}
      </View>

      {pickerOpen && (
        <CharacterPickerModal
          selectedIds={selectedIds}
          onToggle={handleToggle}
          onClose={() => setPickerOpen(false)}
          isPending={isMutating}
        />
      )}
    </ScrollView>
  )
}

function SessionsTab({ id }: { id: string }) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const { data: sessions, isLoading } = useSessions(id)
  const sorted = [...(sessions ?? [])].sort((a, b) => (b.played_at ?? b.scheduled_at ?? b.created_at).localeCompare(a.played_at ?? a.scheduled_at ?? a.created_at))

  if (isLoading) return <View style={styles.loadingTab}><ActivityIndicator color={c.primary} /></View>

  return (
    <ScrollView contentContainerStyle={[styles.tabContent, { paddingBottom: 80 }]} showsVerticalScrollIndicator={false}>
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: c.text }]}>Sessions</Text>
        <TouchableOpacity
          style={[styles.smallBtn, { backgroundColor: c.primary + '22', borderColor: c.primary + '55' }]}
          onPress={() => router.push(`/(app)/campaigns/${id}/sessions/new`)}
        >
          <Ionicons name="add" size={14} color={c.primary} />
          <Text style={[styles.smallBtnText, { color: c.primary }]}>New</Text>
        </TouchableOpacity>
      </View>
      {sorted.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}>
          <Ionicons name="calendar-outline" size={28} color={c.textFaint} />
          <Text style={[styles.emptyCardText, { color: c.textMuted }]}>No sessions yet</Text>
        </View>
      ) : (
        sorted.map((session: Session, i: number) => {
          const statusColor = session.status === 'planned' ? '#F59E0B' : session.status === 'completed' ? '#22c55e' : '#6B7280'
          return (
            <TouchableOpacity
              key={session.id}
              style={[styles.sessionListCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }, i > 0 && { marginTop: SPACING.sm }]}
              onPress={() => router.push(`/(app)/campaigns/${id}/sessions/${session.id}`)}
              activeOpacity={0.8}
            >
              <View style={[styles.sessionDot, { backgroundColor: statusColor }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.sessionListTitle, { color: c.text }]} numberOfLines={1}>
                  {session.title ?? `Session #${session.session_number ?? ''}`}
                </Text>
                <Text style={[styles.sessionListDate, { color: c.textMuted }]}>{formatSessionTime(session)}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={c.textFaint} />
            </TouchableOpacity>
          )
        })
      )}
    </ScrollView>
  )
}

function NotesTab({ id }: { id: string }) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const { data: notes, isLoading } = useNotes(id)
  const sorted = [...(notes ?? [])].sort((a, b) => b.updated_at.localeCompare(a.updated_at))

  if (isLoading) return <View style={styles.loadingTab}><ActivityIndicator color={c.primary} /></View>

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.tabContent, { paddingBottom: 100 }]} showsVerticalScrollIndicator={false}>
        {sorted.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}>
            <Ionicons name="document-text-outline" size={28} color={c.textFaint} />
            <Text style={[styles.emptyCardText, { color: c.textMuted }]}>No notes yet</Text>
          </View>
        ) : (
          sorted.map((note: CampaignNote, i: number) => (
            <TouchableOpacity
              key={note.id}
              style={[styles.noteCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }, i > 0 && { marginTop: SPACING.sm }]}
              onPress={() => router.push(`/(app)/campaigns/${id}/notes/${note.id}`)}
              activeOpacity={0.8}
            >
              <View style={styles.noteCardRow}>
                <View style={{ flex: 1 }}>
                  <View style={styles.noteTitleRow}>
                    <Text style={[styles.noteTitle, { color: c.text }]} numberOfLines={1}>{note.title}</Text>
                    {note.is_shared && <Ionicons name="people-outline" size={12} color={c.textFaint} />}
                  </View>
                  {note.tags.length > 0 && (
                    <Text style={[styles.noteTags, { color: c.primary }]}>{note.tags.map(t => `#${t}`).join(' ')}</Text>
                  )}
                  {note.content && <Text style={[styles.notePreview, { color: c.textMuted }]} numberOfLines={2}>{note.content}</Text>}
                </View>
                <Text style={[styles.noteDate, { color: c.textFaint }]}>
                  {new Date(note.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: c.primary }]}
        onPress={() => router.push(`/(app)/campaigns/${id}/notes/new`)}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  )
}

function WorldTab({ id }: { id: string }) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const items = [
    { label: 'Locations',  icon: 'location' as const,    sub: 'Places & dungeons', path: 'world/locations' },
    { label: 'Factions',   icon: 'people' as const,      sub: 'Groups & alliances', path: 'world/factions' },
    { label: 'Lore',       icon: 'library' as const,     sub: 'History & lore',    path: 'world/lore' },
  ]
  return (
    <ScrollView contentContainerStyle={[styles.tabContent, { paddingBottom: 80 }]} showsVerticalScrollIndicator={false}>
      {items.map(({ label, icon, sub, path }) => (
        <TouchableOpacity
          key={path}
          style={[styles.contentCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}
          onPress={() => router.push(`/(app)/campaigns/${id}/${path}`)}
          activeOpacity={0.7}
        >
          <View style={[styles.contentIcon, { backgroundColor: c.primary + '18' }]}>
            <Ionicons name={icon} size={18} color={c.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.contentLabel, { color: c.text }]}>{label}</Text>
            <Text style={[styles.contentSub, { color: c.textMuted }]}>{sub}</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={c.textFaint} />
        </TouchableOpacity>
      ))}
    </ScrollView>
  )
}

// ─── Main screen ───────────────────────────────────────────────────────────────

export default function CampaignDetailScreen() {
  const insets = useSafeAreaInsets()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const { data: campaign, isLoading } = useCampaign(id)
  const { session } = useAuth()
  const updateStatus = useUpdateCampaignStatus()
  const deleteCampaign = useDeleteCampaign()

  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const isOwner =
    campaign?.created_by === session?.user?.id ||
    campaign?.dungeon_master_id === session?.user?.id

  async function handleDelete() {
    setDeleteError(null)
    try {
      await deleteCampaign.mutateAsync(id)
      router.replace('/(app)/campaigns')
    } catch (err) {
      setDeleteError((err as Error).message)
    }
  }

  if (isLoading) {
    return (
      <View style={[styles.fill, { backgroundColor: c.bg, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator color={c.primary} size="large" />
      </View>
    )
  }

  if (!campaign) {
    return (
      <View style={[styles.fill, { backgroundColor: c.bg, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: c.textMuted }}>Campaign not found.</Text>
      </View>
    )
  }

  const nextStatuses = CAMPAIGN_STATUS_TRANSITIONS[campaign.status as CampaignStatus]

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      {/* ── Screen header ── */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.sm, backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="chevron-back" size={22} color={c.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]} numberOfLines={1}>
          {campaign.name}
        </Text>
        <View style={styles.headerActions}>
          {isOwner && (
            <TouchableOpacity onPress={() => router.push(`/(app)/campaigns/${id}/edit`)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="pencil-outline" size={20} color={c.textMuted} />
            </TouchableOpacity>
          )}
          {isOwner && (
            <TouchableOpacity onPress={() => { setShowDeleteConfirm(true); setDeleteError(null) }} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="ellipsis-horizontal" size={22} color={c.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── Tab bar ── */}
      <View style={[styles.tabBar, { backgroundColor: c.surface, borderBottomColor: c.border + '44' }]}>
        {TABS.map((tab) => {
          const isActive = tab.key === activeTab
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabBtn, isActive && { borderBottomColor: c.primary }]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text style={[styles.tabBtnText, { color: isActive ? c.primary : c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>

      {/* ── Tab content ── */}
      <View style={styles.fill}>
        {activeTab === 'overview'  && <OverviewTab id={id} />}
        {activeTab === 'players'   && <PlayersTab id={id} />}
        {activeTab === 'sessions'  && <SessionsTab id={id} />}
        {activeTab === 'notes'     && <NotesTab id={id} />}
        {activeTab === 'world'     && <WorldTab id={id} />}
      </View>

      {/* Status actions bar */}
      {isOwner && nextStatuses.length > 0 && activeTab === 'overview' && (
        <StatusActionBar
          campaign={campaign}
          onStatusChange={(status) => updateStatus.mutate({ id, status })}
          loading={updateStatus.isPending}
        />
      )}

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.xl ?? 20 }]}>
            <Text style={[styles.modalTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Delete Campaign</Text>
            <Text style={[styles.modalBody, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              Delete "{campaign.name}"? This cannot be undone.
            </Text>
            {deleteError && (
              <Text style={[styles.modalError, { color: '#ef4444' }]}>{deleteError}</Text>
            )}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, { borderColor: c.border }]}
                onPress={() => setShowDeleteConfirm(false)}
                disabled={deleteCampaign.isPending}
              >
                <Text style={[styles.modalBtnText, { color: c.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnDestructive]}
                onPress={handleDelete}
                disabled={deleteCampaign.isPending}
              >
                {deleteCampaign.isPending
                  ? <ActivityIndicator size="small" color="#fff" />
                  : <Text style={[styles.modalBtnText, { color: '#fff' }]}>Delete</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  fill:              { flex: 1 },
  // Delete modal
  modalOverlay:      { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  modalCard:         { width: '88%', maxWidth: 400, borderWidth: 1, padding: SPACING.lg, gap: SPACING.md },
  modalTitle:        { fontSize: 18, fontWeight: '800' },
  modalBody:         { fontSize: 14, lineHeight: 21 },
  modalError:        { fontSize: 13 },
  modalActions:      { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.sm },
  modalBtn:          { flex: 1, borderWidth: 1, borderRadius: 10, paddingVertical: SPACING.md, alignItems: 'center', justifyContent: 'center' },
  modalBtnDestructive: { backgroundColor: '#ef4444', borderColor: '#ef4444' },
  modalBtnText:      { fontSize: 15, fontWeight: '700' },
  // Header
  header:            { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, borderBottomWidth: 1, gap: SPACING.sm },
  headerTitle:       { flex: 1, fontSize: 17, fontWeight: '700' },
  headerActions:     { flexDirection: 'row', gap: SPACING.md, alignItems: 'center' },
  // Tab bar
  tabBar:            { flexDirection: 'row', borderBottomWidth: 1 },
  tabBtn:            { flex: 1, alignItems: 'center', paddingVertical: SPACING.sm + 2, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabBtnText:        { fontSize: 12, fontWeight: '600', letterSpacing: 0.3 },
  // Tab content
  tabContent:        { paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg },
  loadingTab:        { flex: 1, alignItems: 'center', justifyContent: 'center' },
  // Sections
  section:           { marginBottom: SPACING.lg },
  sectionTitle:      { fontSize: 16, fontWeight: '700' },
  sectionRow:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.sm },
  seeAll:            { fontSize: 13, fontWeight: '600' },
  smallBtn:          { flexDirection: 'row', alignItems: 'center', gap: 3, borderWidth: 1, borderRadius: 8, paddingHorizontal: SPACING.sm, paddingVertical: 4 },
  smallBtnText:      { fontSize: 12, fontWeight: '600' },
  aboutText:         { fontSize: 14, lineHeight: 22 },
  // Hero image
  heroImage:         { height: 160, borderRadius: 12, marginBottom: SPACING.lg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  heroImageFill:     { width: '100%', height: '100%', resizeMode: 'cover' },
  // Next session card
  sessionCard:       { borderWidth: 1, padding: SPACING.md, flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  sessionIcon:       { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  sessionInfo:       { flex: 1 },
  sessionLabel:      { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 },
  sessionTime:       { fontSize: 18, fontWeight: '700' },
  sessionTitle:      { fontSize: 12, marginTop: 2 },
  // Session list
  sessionListCard:   { borderWidth: 1, padding: SPACING.md, flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  sessionDot:        { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  sessionListTitle:  { fontSize: 15, fontWeight: '600' },
  sessionListDate:   { fontSize: 12, marginTop: 2 },
  // Note cards
  noteCard:          { borderWidth: 1, padding: SPACING.md },
  noteCardRow:       { flexDirection: 'row', gap: SPACING.sm },
  noteIcon:          { width: 28, height: 28, borderRadius: 6, alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 },
  noteTitleRow:      { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  noteTitle:         { fontSize: 15, fontWeight: '600', flex: 1 },
  noteTags:          { fontSize: 11, fontWeight: '600', marginTop: 1 },
  notePreview:       { fontSize: 12, marginTop: 2, lineHeight: 18 },
  noteDate:          { fontSize: 11, flexShrink: 0 },
  // Content cards
  contentCard:       { borderWidth: 1, padding: SPACING.md, flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.sm },
  contentIcon:       { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  contentLabel:      { fontSize: 15, fontWeight: '600' },
  contentSub:        { fontSize: 12, marginTop: 1 },
  // Members
  memberRow:         { borderWidth: 1, padding: SPACING.sm + 2, flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.sm },
  memberAvatar:      { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  memberAvatarText:  { fontSize: 13, fontWeight: '800' },
  memberName:        { fontSize: 15, fontWeight: '600' },
  memberSub:         { fontSize: 11, marginTop: 1, textTransform: 'capitalize' },
  // Empty card
  emptyCard:         { borderWidth: 1, borderStyle: 'dashed', padding: SPACING.xl, alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  emptyCardText:     { fontSize: 14 },
  // FAB
  fab:               { position: 'absolute', bottom: 24, right: SPACING.lg, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
})
