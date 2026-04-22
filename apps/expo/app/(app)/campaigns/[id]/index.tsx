import { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import {
  useCampaign,
  useDeleteCampaign,
  useUpdateCampaignStatus,
  useAuth,
  useCampaignMembers,
  useMyCharacters,
  useAssignCharacter,
} from '@runechronicle/api'
import { CAMPAIGN_STATUS_TRANSITIONS } from '@runechronicle/types'
import type { CampaignStatus } from '@runechronicle/types'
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
  const { data: myCharacters } = useMyCharacters()
  const updateStatus = useUpdateCampaignStatus()
  const deleteCampaign = useDeleteCampaign()
  const assignCharacter = useAssignCharacter()

  const [pickerOpen, setPickerOpen] = useState(false)

  const isOwner =
    campaign?.created_by === session?.user?.id ||
    campaign?.dungeon_master_id === session?.user?.id

  // Find the current user's membership record
  const myMember = members?.find((m) => m.user_id === session?.user?.id)

  // Find the character the user has assigned to this campaign
  const myAssignedCharacter = myMember?.character_id
    ? (myCharacters ?? []).find((c) => c.id === myMember.character_id) ?? null
    : null

  async function handleAssignCharacter(characterId: string | null) {
    if (!myMember) return
    try {
      await assignCharacter.mutateAsync({ memberId: myMember.id, characterId })
      setPickerOpen(false)
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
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
            await deleteCampaign.mutateAsync(id)
            router.replace('/(app)/campaigns')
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

  return (
    <ScrollView style={[styles.fill, { backgroundColor: c.bg }]} contentContainerStyle={{ paddingBottom: 40 }}>

      {/* ── Header ── */}
      <View style={[styles.header, { backgroundColor: c.surface, borderBottomColor: c.border + '55' }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={[styles.back, { color: c.goldMid, fontFamily: theme.fonts.body.family }]}>← Back</Text>
          </TouchableOpacity>
          {isOwner && (
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.iconBtn}
                onPress={() => router.push(`/(app)/campaigns/${id}/edit`)}
              >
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

        {/* ── My Character card ── */}
        {myMember && (
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
              YOUR CHARACTER
            </Text>
            <TouchableOpacity
              style={[styles.characterCard, { backgroundColor: c.surface, borderColor: myAssignedCharacter ? c.goldMid + '44' : c.border, borderRadius: b.md }]}
              onPress={() => setPickerOpen(true)}
              activeOpacity={0.7}
            >
              {myAssignedCharacter ? (
                <>
                  {/* Avatar */}
                  <View style={[styles.charAvatar, { backgroundColor: c.goldMid + '22', borderColor: c.goldMid + '44' }]}>
                    <Text style={[styles.charAvatarText, { color: c.goldMid, fontFamily: theme.fonts.heading.family }]}>
                      {myAssignedCharacter.name.slice(0, 2).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.charInfo}>
                    <Text style={[styles.charName, { color: c.text, fontFamily: theme.fonts.body.family }]}>
                      {myAssignedCharacter.name}
                    </Text>
                    <Text style={[styles.charSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                      {[
                        myAssignedCharacter.type === 'pc' ? `Level ${myAssignedCharacter.level}` : 'NPC',
                        myAssignedCharacter.race,
                        myAssignedCharacter.class,
                      ].filter(Boolean).join(' · ')}
                    </Text>
                  </View>
                  <View style={styles.charChevron}>
                    <Text style={[styles.charChangeLabel, { color: c.goldMid, fontFamily: theme.fonts.caption.family }]}>Change</Text>
                    <Ionicons name="chevron-forward" size={14} color={c.goldMid} />
                  </View>
                </>
              ) : (
                <>
                  <View style={[styles.charAvatar, { backgroundColor: c.bg, borderColor: c.border }]}>
                    <Text style={{ fontSize: 20 }}>🧙</Text>
                  </View>
                  <View style={styles.charInfo}>
                    <Text style={[styles.charName, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                      No character assigned
                    </Text>
                    <Text style={[styles.charSub, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                      Tap to select a character
                    </Text>
                  </View>
                  <View style={styles.charChevron}>
                    <Text style={[styles.charChangeLabel, { color: c.goldMid, fontFamily: theme.fonts.caption.family }]}>Assign</Text>
                    <Ionicons name="chevron-forward" size={14} color={c.goldMid} />
                  </View>
                </>
              )}
            </TouchableOpacity>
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

        {/* ── Started date ── */}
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
          { label: 'Characters', subtitle: 'PCs, NPCs & relationships', icon: 'people', path: 'characters' },
          { label: 'Sessions',   subtitle: 'Session logs & history',     icon: 'calendar', path: 'sessions' },
          { label: 'Quests',     subtitle: 'Active & completed quests',  icon: 'flag',     path: 'quests' },
          { label: 'World & Lore', subtitle: 'Locations, factions & lore', icon: 'earth', path: 'world' },
          { label: 'Maps',       subtitle: 'World, regional & dungeon maps', icon: 'map',  path: 'maps' },
          { label: 'Notes',      subtitle: 'DM & shared campaign notes', icon: 'document-text', path: 'notes' },
          { label: 'Combat',     subtitle: 'Encounters & initiative tracker', icon: 'flash', path: 'combat' },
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

      {/* ── Character Picker ── */}
      {pickerOpen && myMember && (
        <CharacterPickerModal
          currentCharacterId={myMember.character_id}
          isPending={assignCharacter.isPending}
          onSelect={handleAssignCharacter}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  fill:             { flex: 1 },
  center:           { alignItems: 'center', justifyContent: 'center' },
  header:           { paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.xl, borderBottomWidth: 1 },
  headerRow:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.md },
  headerActions:    { flexDirection: 'row', gap: SPACING.md },
  iconBtn:          { padding: 4 },
  back:             { fontSize: 14 },
  title:            { fontSize: 24, fontWeight: '700', marginBottom: SPACING.sm },
  desc:             { fontSize: 13, marginTop: SPACING.sm, lineHeight: 20 },
  body:             { paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl },
  section:          { marginBottom: SPACING.md },
  sectionLabel:     { fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', marginBottom: SPACING.sm },
  infoCard:         { borderWidth: 1, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  infoValue:        { fontSize: 15 },
  navCard:          { borderWidth: 1, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.md },
  navCardValue:     { fontSize: 15, marginTop: 2 },
  contentCard:      { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  contentIcon:      { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  contentInfo:      { flex: 1 },
  contentLabel:     { fontSize: 15, fontWeight: '500' },
  contentSub:       { fontSize: 11, marginTop: 2, letterSpacing: 0.3 },
  // Character card
  characterCard:    { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, flexDirection: 'row', alignItems: 'center' },
  charAvatar:       { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  charAvatarText:   { fontSize: 15, fontWeight: '700' },
  charInfo:         { flex: 1 },
  charName:         { fontSize: 15, fontWeight: '600' },
  charSub:          { fontSize: 11, marginTop: 2, letterSpacing: 0.3 },
  charChevron:      { flexDirection: 'row', alignItems: 'center', gap: 2 },
  charChangeLabel:  { fontSize: 11, fontWeight: '600', letterSpacing: 0.5 },
})
