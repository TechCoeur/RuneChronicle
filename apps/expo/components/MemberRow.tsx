import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { MEMBER_ROLE_LABELS } from '@runechronicle/types'
import type { CampaignMemberWithProfile, Character } from '@runechronicle/types'

interface Props {
  member: CampaignMemberWithProfile
  isOwner: boolean
  isSelf: boolean
  assignedCharacter?: Character | null
  onRemove: () => void
  onChangeRole: () => void
  onAssignCharacter?: () => void
}

const ROLE_COLORS = {
  dungeon_master: '#c9a84c',
  player: '#10B981',
  observer: '#6B7280',
}

export function MemberRow({ member, isOwner, isSelf, assignedCharacter, onRemove, onChangeRole, onAssignCharacter }: Props) {
  const name = member.profile.display_name ?? member.profile.username ?? 'Adventurer'
  const initials = name.slice(0, 2).toUpperCase()
  const roleColor = ROLE_COLORS[member.role]

  return (
    <View className="bg-white/5 rounded-xl px-4 py-3 border border-parchment/10">
      <View className="flex-row items-center">
        {/* Avatar */}
        <View
          className="w-10 h-10 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: `${roleColor}33` }}
        >
          <Text className="font-bold text-sm" style={{ color: roleColor }}>
            {initials}
          </Text>
        </View>

        {/* Info */}
        <View className="flex-1">
          <Text className="text-parchment font-medium text-sm">
            {name}
            {isSelf && <Text className="text-parchment/40"> (you)</Text>}
          </Text>
          <Text className="text-xs mt-0.5" style={{ color: roleColor }}>
            {MEMBER_ROLE_LABELS[member.role]}
          </Text>
        </View>

        {/* Owner actions */}
        {isOwner && !isSelf && (
          <View className="flex-row gap-3">
            <TouchableOpacity onPress={onChangeRole} hitSlop={8}>
              <Ionicons name="shield-outline" size={18} color="rgba(245,230,200,0.5)" />
            </TouchableOpacity>
            <TouchableOpacity onPress={onRemove} hitSlop={8}>
              <Ionicons name="remove-circle-outline" size={18} color="#EF4444" />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Character assignment — shown for players, tappable only for self */}
      {member.role === 'player' && (
        <TouchableOpacity
          className="flex-row items-center gap-2 mt-2.5 pt-2.5 border-t border-parchment/10"
          onPress={isSelf ? onAssignCharacter : undefined}
          disabled={!isSelf}
          activeOpacity={isSelf ? 0.6 : 1}
        >
          <Ionicons
            name={assignedCharacter ? 'person' : 'person-outline'}
            size={13}
            color={assignedCharacter ? '#c9a84c' : 'rgba(245,230,200,0.3)'}
          />
          <Text className="text-xs flex-1" style={{ color: assignedCharacter ? 'rgba(245,230,200,0.75)' : 'rgba(245,230,200,0.3)' }} numberOfLines={1}>
            {assignedCharacter ? assignedCharacter.name : 'No character assigned'}
          </Text>
          {isSelf && (
            <Text className="text-gold text-xs font-medium">
              {assignedCharacter ? 'Change' : 'Assign'}
            </Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  )
}
