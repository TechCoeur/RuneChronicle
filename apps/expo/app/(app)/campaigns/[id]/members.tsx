import { useState } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import {
  useCampaignMembers,
  usePendingInvitations,
  useRemoveMember,
  useUpdateMemberRole,
  useCancelInvitation,
  useMemberCharacters,
  useAddMemberCharacter,
  useRemoveMemberCharacter,
  useAuth,
  useCampaign,
} from '@runechronicle/api'
import { MEMBER_ROLE_LABELS } from '@runechronicle/types'
import type { MemberRole, CampaignInvitation, CampaignMemberWithProfile } from '@runechronicle/types'
import { MemberRow } from '@/components/MemberRow'
import { InviteModal } from '@/components/InviteModal'
import { CharacterPickerModal } from '@/components/CharacterPickerModal'

export default function MembersScreen() {
  const { id: campaignId } = useLocalSearchParams<{ id: string }>()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [pickerMember, setPickerMember] = useState<CampaignMemberWithProfile | null>(null)
  const { session } = useAuth()
  const { data: campaign } = useCampaign(campaignId)
  const { data: members, isLoading: membersLoading } = useCampaignMembers(campaignId)
  const { data: invitations } = usePendingInvitations(campaignId)
  const removeMember = useRemoveMember()
  const updateRole = useUpdateMemberRole()
  const cancelInvitation = useCancelInvitation()
  const addCharacter    = useAddMemberCharacter()
  const removeCharacter = useRemoveMemberCharacter()

  // Characters already assigned to the member whose picker is open
  const { data: pickerMemberChars = [] } = useMemberCharacters(pickerMember?.id)
  const pickerSelectedIds = pickerMemberChars.map((c) => c.id)

  const isOwner =
    campaign?.created_by === session?.user?.id ||
    campaign?.dungeon_master_id === session?.user?.id

  async function handleToggle(characterId: string) {
    if (!pickerMember) return
    try {
      if (pickerSelectedIds.includes(characterId)) {
        await removeCharacter.mutateAsync({ memberId: pickerMember.id, characterId })
      } else {
        await addCharacter.mutateAsync({ memberId: pickerMember.id, characterId, campaignId })
      }
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  function handleRemoveMember(userId: string, displayName: string) {
    Alert.alert(
      'Remove Member',
      `Remove ${displayName} from this campaign?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeMember.mutate({ campaignId, userId }),
        },
      ]
    )
  }

  function handleChangeRole(userId: string, currentRole: MemberRole) {
    const roles: MemberRole[] = ['dungeon_master', 'player', 'observer']
    const options = roles
      .filter((r) => r !== currentRole)
      .map((r) => ({
        text: MEMBER_ROLE_LABELS[r],
        onPress: () => updateRole.mutate({ campaignId, userId, role: r }),
      }))

    Alert.alert('Change Role', 'Select a new role:', [
      ...options,
      { text: 'Cancel', style: 'cancel' },
    ])
  }

  return (
    <View className="flex-1">
      {/* Header */}
      <View className="bg-ink px-5 pt-5 pb-4 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-parchment text-lg font-bold">Party Members</Text>
        {isOwner ? (
          <TouchableOpacity
            className="bg-gold rounded-full px-3 py-1"
            onPress={() => setInviteOpen(true)}
          >
            <Text className="text-ink text-sm font-bold">Invite</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 60 }} />
        )}
      </View>

      {membersLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#c9a84c" />
        </View>
      ) : (
        <FlatList
          data={members}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MemberRow
              member={item}
              isOwner={isOwner}
              isSelf={item.user_id === session?.user?.id}
              onRemove={() =>
                handleRemoveMember(
                  item.user_id,
                  item.profile.display_name ?? item.profile.username ?? 'this member'
                )
              }
              onChangeRole={() => handleChangeRole(item.user_id, item.role)}
              onAssignCharacter={() => setPickerMember(item)}
            />
          )}
          contentContainerClassName="p-4 gap-2"
          ListHeaderComponent={
            invitations && invitations.length > 0 ? (
              <View className="mb-4">
                <Text className="text-parchment/50 text-xs uppercase tracking-wider font-medium mb-2">
                  Pending Invitations ({invitations.length})
                </Text>
                {invitations.map((inv: CampaignInvitation) => (
                  <View
                    key={inv.id}
                    className="bg-white/5 rounded-lg px-4 py-3 mb-2 flex-row items-center justify-between border border-parchment/10"
                  >
                    <View>
                      <Text className="text-parchment text-sm">{inv.email ?? 'Private Invite Link'}</Text>
                      <Text className="text-parchment/50 text-xs">{MEMBER_ROLE_LABELS[inv.role]}</Text>
                    </View>
                    {isOwner && (
                      <TouchableOpacity
                        onPress={() =>
                          cancelInvitation.mutate({ invitationId: inv.id, campaignId })
                        }
                      >
                        <Text className="text-red-400 text-xs">Cancel</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </View>
            ) : null
          }
          ListFooterComponent={<View className="h-8" />}
        />
      )}

      {inviteOpen && (
        <InviteModal
          campaignId={campaignId}
          onClose={() => setInviteOpen(false)}
        />
      )}

      {pickerMember && (
        <CharacterPickerModal
          selectedIds={pickerSelectedIds}
          isPending={addCharacter.isPending || removeCharacter.isPending}
          onToggle={handleToggle}
          onClose={() => setPickerMember(null)}
        />
      )}
    </View>
  )
}
