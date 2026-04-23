import { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import {
  useCampaign,
  useDeleteCampaign,
  useUpdateCampaignStatus,
  useAuth,
  useCampaignMembers,
  useMemberCharacters,
  useAddMemberCharacter,
  useRemoveMemberCharacter,
} from '@runechronicle/api'
import { CAMPAIGN_STATUS_TRANSITIONS } from '@runechronicle/types'
import type { CampaignStatus, Character } from '@runechronicle/types'
import { StatusBadge } from '@/components/StatusBadge'
import { StatusActionBar } from '@/components/StatusActionBar'
import { CharacterPickerModal } from '@/components/CharacterPickerModal'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

export default function CampaignDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders

  const { data: campaign, isLoading } = useCampaign(id)
  const { session } = useAuth()
  const { data: members } = useCampaignMembers(id)
  const updateStatus = useUpdateCampaignStatus()
  const deleteCampaign = useDeleteCampaign()

  const [pickerOpen, setPickerOpen] = useState(false)

  const isOwner =
    campaign?.created_by === session?.user?.id ||
    campaign?.dungeon_master_id === session?.user?.id

  // Current user's membership record
  const myMember = members?.find((m) => m.user_id === session?.user?.id)

  // All characters this user has brought into this campaign
  const { data: myCharacters = [] } = useMemberCharacters(myMember?.id)
  const addCharacter    = useAddMemberCharacter()
  const removeCharacter = useRemoveMemberCharacter()

  const selectedIds = myCharacters.map((c) => c.id)

  async function handleToggle(characterId: string) {
    if (!myMember) return
    if (selectedIds.includes(characterId)) {
      // Remove
      try {
        await removeCharacter.mutateAsync({ memberId: myMember.id, characterId })
      } catch (err) {
        Alert.alert('Error', (err as Error).message)
      }
    } else {
      // Add
      try {
        await addCharacter.mutateAsync({ memberId: myMember.id, characterId, campaignId: id })
      } catch (err) {
        Alert.alert('Error', (err as Error).message)
      }
    }
  }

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
            try {
              await deleteCampaign.mutateAsync(id)
              router.replace('/(app)/campaigns')
            } catch (err) {
              Alert.alert('Delete failed', (err as Error).message)
            }
          },
        },
      ]
    )
  }

  if (isLoading) {
    return (
      <View style={[styles.fill, styles.center]}>
        <ActivityIndicator color={c.goldMid} />
      </View>
    )
  }

  if (!campaign) {
    return (
      <View style={[styles.fill, styles.center]}>
        <Text style={{ color: c.textMuted }}>Campaign not found.</Text>
      </View>
    )
  }

  const nextStatuses = CAMPAIGN_STATUS_TRANSITIONS[campaign.status as CampaignStatus]
  const isMutating = addCharacter.isPending || removeCharacter.isPending

  return (
    <ScrollView style={[styles.fill, { backgroundColor: c.bg }]} contentContainerStyle={{ paddingBottom: 48 }}>

      {/* ── Header ── */}
      <View style={[styles.header, { backgroundColor: c.surface, borderBottomColor: c.border + '55' }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={[styles.back, { color: c.goldMid, fontFamily: theme.fonts.body.family }]}>← Back</Text>
          </TouchableOpacity>
          {isOwner && (
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.iconBtn} onPress={() => router.push(`/(app)/campaigns/${id}/edit`)}>
                <Ionicons name="pencil" size={20} color={c.goldMid} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={handleDelete}>
                <Ionicons name="trash" size={20} color={c.danger} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        <Text style={[styles.title, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
          {campaign.name}
        </Text>
        <StatusBadge status={campaign.status} />

        {campaign.description ? (
          <Text style={[styles.desc, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
            {campaign.description}
          </Text>
        ) : null}
      </View>

      <View style={styles.body}>

        {/* ── My Characters ── */}
        {myMember && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                YOUR CHARACTERS
              </Text>
              <TouchableOpacity
                style={[styles.addBtn, { backgroundColor: c.goldMid + '22', borderColor: c.goldMid + '55', borderRadius: b.sm }]}
                onPress={() => setPickerOpen(true)}
                disabled={isMutating}
              >
                <Ionicons name="add" size={14} color={c.goldMid} />
                <Text style={[styles.addBtnLabel, { color: c.goldMid, fontFamily: theme.fonts.caption.family }]}>Add</Text>
              </TouchableOpacity>
            </View>

            {myCharacters.length === 0 ? (
              /* Empty state — tap to open picker */
              <TouchableOpacity
                style={[styles.emptyCharCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}
                onPress={() => setPickerOpen(true)}
                activeOpacity={0.7}
              >
                <Text style={[styles.emptyCharIcon, { color: c.textFaint }]}>🧙</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.emptyCharTitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                    No characters yet
                  </Text>
                  <Text style={[styles.emptyCharSub, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                    Tap to add characters from your roster
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={c.textFaint} />
              </TouchableOpacity>
            ) : (
              myCharacters.map((char: Character) => (
                <View
                  key={char.id}
                  style={[styles.charRow, { backgroundColor: c.surface, borderColor: c.goldMid + '44', borderRadius: b.md }]}
                >
                  {/* Avatar */}
                  <View style={[styles.charAvatar, { backgroundColor: c.goldMid + '22', borderColor: c.goldMid + '44' }]}>
                    <Text style={[styles.charAvatarText, { color: c.goldMid, fontFamily: theme.fonts.heading.family }]}>
                      {char.name.slice(0, 2).toUpperCase()}
                    </Text>
                  </View>

                  {/* Info */}
                  <View style={styles.charInfo}>
                    <Text style={[styles.charName, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>
                      {char.name}
                    </Text>
                    <Text style={[styles.charSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]} numberOfLines={1}>
                      {[char.type === 'pc' ? `Level ${char.level}` : 'NPC', char.race, char.class]
                        .filter(Boolean)
                        .join(' · ')}
                    </Text>
                  </View>

                  {/* Remove */}
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => {
                      Alert.alert(
                        'Remove character',
                        `Remove ${char.name} from this campaign?`,
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Remove',
                            style: 'destructive',
                            onPress: () => myMember && removeCharacter.mutate({ memberId: myMember.id, characterId: char.id }),
                          },
                        ]
                      )
                    }}
                    disabled={isMutating}
                    hitSlop={8}
                  >
                    <Ionicons name="close-circle" size={20} color={c.textFaint} />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}

        {/* ── Dungeon Master ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
            DUNGEON MASTER
          </Text>
          <View style={[styles.infoCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}>
            <Text style={[styles.infoValue, { color: c.text, fontFamily: theme.fonts.body.family }]}>
              {campaign.dungeon_master?.display_name ?? campaign.dungeon_master?.username ?? '—'}
            </Text>
          </View>
        </View>

        {/* ── Started ── */}
        {campaign.started_at && (
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              STARTED
            </Text>
            <View style={[styles.infoCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}>
              <Text style={[styles.infoValue, { color: c.text, fontFamily: theme.fonts.body.family }]}>
                {new Date(campaign.started_at).toLocaleDateString()}
              </Text>
            </View>
          </View>
        )}

        {/* ── Party Members ── */}
        <TouchableOpacity
          style={[styles.navCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}
          onPress={() => router.push(`/(app)/campaigns/${id}/members`)}
          activeOpacity={0.7}
        >
          <View>
            <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              PARTY MEMBERS
            </Text>
            <Text style={[styles.navCardValue, { color: c.text, fontFamily: theme.fonts.body.family }]}>
              View & manage members
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={c.textFaint} />
        </TouchableOpacity>

        {/* ── Campaign Content ── */}
        <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family, marginTop: SPACING.lg, marginBottom: SPACING.sm }]}>
          CAMPAIGN CONTENT
        </Text>

        {[
          { label: 'Characters',   subtitle: 'PCs, NPCs & relationships',     icon: 'people',        path: 'characters' },
          { label: 'Sessions',     subtitle: 'Session logs & history',         icon: 'calendar',      path: 'sessions' },
          { label: 'Quests',       subtitle: 'Active & completed quests',      icon: 'flag',          path: 'quests' },
          { label: 'World & Lore', subtitle: 'Locations, factions & lore',     icon: 'earth',         path: 'world' },
          { label: 'Maps',         subtitle: 'World, regional & dungeon maps', icon: 'map',           path: 'maps' },
          { label: 'Notes',        subtitle: 'DM & shared campaign notes',     icon: 'document-text', path: 'notes' },
          { label: 'Combat',       subtitle: 'Encounters & initiative tracker', icon: 'flash',        path: 'combat' },
        ].map(({ label, subtitle, icon, path }) => (
          <TouchableOpacity
            key={path}
            style={[styles.contentCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}
            onPress={() => router.push(`/(app)/campaigns/${id}/${path}`)}
            activeOpacity={0.7}
          >
            <View style={[styles.contentIcon, { backgroundColor: c.goldMid + '18' }]}>
              <Ionicons name={icon as any} size={18} color={c.goldMid} />
            </View>
            <View style={styles.contentInfo}>
              <Text style={[styles.contentLabel, { color: c.text, fontFamily: theme.fonts.body.family }]}>{label}</Text>
              <Text style={[styles.contentSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>{subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={c.textFaint} />
          </TouchableOpacity>
        ))}

        {/* ── Status actions ── */}
        {isOwner && nextStatuses.length > 0 && (
          <StatusActionBar
            campaign={campaign}
            onStatusChange={(status) => updateStatus.mutate({ id, status })}
            loading={updateStatus.isPending}
          />
        )}
      </View>

      {/* ── Character Picker Modal ── */}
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

const styles = StyleSheet.create({
  fill:           { flex: 1 },
  center:         { alignItems: 'center', justifyContent: 'center' },
  // Header
  header:         { paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.xl, borderBottomWidth: 1 },
  headerRow:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.md },
  headerActions:  { flexDirection: 'row', gap: SPACING.md },
  iconBtn:        { padding: 4 },
  back:           { fontSize: 14 },
  title:          { fontSize: 24, fontWeight: '700', marginBottom: SPACING.sm },
  desc:           { fontSize: 13, marginTop: SPACING.sm, lineHeight: 20 },
  // Body
  body:           { paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl },
  section:        { marginBottom: SPACING.md },
  sectionHeader:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.sm },
  sectionLabel:   { fontSize: 10, letterSpacing: 2, textTransform: 'uppercase' },
  addBtn:         { flexDirection: 'row', alignItems: 'center', gap: 3, borderWidth: 1, paddingHorizontal: SPACING.sm, paddingVertical: 4 },
  addBtnLabel:    { fontSize: 11, fontWeight: '600', letterSpacing: 0.5 },
  // Info card
  infoCard:       { borderWidth: 1, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  infoValue:      { fontSize: 15 },
  // Nav card (Party Members)
  navCard:        { borderWidth: 1, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.md },
  navCardValue:   { fontSize: 15, marginTop: 2 },
  // Content cards
  contentCard:    { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  contentIcon:    { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  contentInfo:    { flex: 1 },
  contentLabel:   { fontSize: 15, fontWeight: '500' },
  contentSub:     { fontSize: 11, marginTop: 2, letterSpacing: 0.3 },
  // Character rows
  emptyCharCard:  { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  emptyCharIcon:  { fontSize: 24 },
  emptyCharTitle: { fontSize: 14, fontWeight: '500' },
  emptyCharSub:   { fontSize: 11, marginTop: 2, letterSpacing: 0.3 },
  charRow:        { flexDirection: 'row', alignItems: 'center', borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm + 2, marginBottom: SPACING.sm },
  charAvatar:     { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  charAvatarText: { fontSize: 15, fontWeight: '700' },
  charInfo:       { flex: 1 },
  charName:       { fontSize: 15, fontWeight: '600' },
  charSub:        { fontSize: 11, marginTop: 2, letterSpacing: 0.3 },
  removeBtn:      { padding: 4 },
})
