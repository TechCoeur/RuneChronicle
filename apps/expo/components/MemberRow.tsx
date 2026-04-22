import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { MEMBER_ROLE_LABELS } from '@runechronicle/types'
import type { CampaignMemberWithProfile } from '@runechronicle/types'

interface Props {
  member: CampaignMemberWithProfile
  isOwner: boolean
  isSelf: boolean
  onRemove: () => void
  onChangeRole: () => void
  onAssignCharacter?: () => void
}

const ROLE_COLORS = {
  dungeon_master: '#c9a84c',
  player: '#10B981',
  observer: '#6B7280',
}

export function MemberRow({ member, isOwner, isSelf, onRemove, onChangeRole, onAssignCharacter }: Props) {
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

      {/* Character assignment shortcut — players only, tappable only for self */}
      {member.role === 'player' && isSelf && onAssignCharacter && (
        <TouchableOpacity
          className="flex-row items-center gap-2 mt-2.5 pt-2.5 border-t border-parchment/10"
          onPress={onAssignCharacter}
          activeOpacity={0.6}
        >
          <Ionicons name="people-outline" size={13} color="rgba(245,230,200,0.4)" />
          <Text className="text-gold text-xs font-medium flex-1">
            Manage my characters
          </Text>
          <Ionicons name="chevron-forward" size={12} color="rgba(201,168,76,0.6)" />
        </TouchableOpacity>
      )}
    </View>
  )
}
