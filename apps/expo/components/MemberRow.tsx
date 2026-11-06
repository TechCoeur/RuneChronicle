import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { MEMBER_ROLE_LABELS } from '@runechronicle/types'
import type { CampaignMemberWithProfile } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'

interface Props {
  member: CampaignMemberWithProfile
  isOwner: boolean
  isSelf: boolean
  onRemove: () => void
  onChangeRole: () => void
  onAssignCharacter?: () => void
}

export function MemberRow({ member, isOwner, isSelf, onRemove, onChangeRole, onAssignCharacter }: Props) {
  const { theme, isDarkMode } = useTheme()
  const c = theme.colors
  const roleColors = {
    dungeon_master: isDarkMode ? c.goldMid : '#854d0e',
    player: isDarkMode ? '#34d399' : '#047857',
    observer: c.textMuted,
  }
  const name = member.profile.display_name ?? member.profile.username ?? 'Adventurer'
  const initials = name.slice(0, 2).toUpperCase()
  const roleColor = roleColors[member.role]
  const actionColor = isDarkMode ? c.accent : c.primary
  const dangerColor = isDarkMode ? '#f87171' : '#b91c1c'

  return (
    <View className="rounded-xl px-4 py-3 border" style={{ backgroundColor: c.surface, borderColor: c.border }}>
      <View className="flex-row items-center">
        {/* Avatar */}
        <View
          className="w-10 h-10 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: `${roleColor}1a` }}
        >
          <Text className="font-bold text-sm" style={{ color: roleColor }}>
            {initials}
          </Text>
        </View>

        {/* Info */}
        <View className="flex-1">
          <Text className="font-medium text-sm" style={{ color: c.text }}>
            {name}
            {isSelf && <Text style={{ color: c.textMuted }}> (you)</Text>}
          </Text>
          <Text className="text-xs mt-0.5" style={{ color: roleColor }}>
            {MEMBER_ROLE_LABELS[member.role]}
          </Text>
        </View>

        {/* Owner actions */}
        {isOwner && !isSelf && (
          <View className="flex-row gap-3">
            <TouchableOpacity onPress={onChangeRole} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Change role for ${name}`}>
              <Ionicons name="shield-outline" size={18} color={c.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity onPress={onRemove} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Remove ${name} from campaign`}>
              <Ionicons name="remove-circle-outline" size={18} color={dangerColor} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Character assignment shortcut — players only, tappable only for self */}
      {member.role === 'player' && isSelf && onAssignCharacter && (
        <TouchableOpacity
          className="flex-row items-center gap-2 mt-2.5 pt-2.5 border-t"
          style={{ borderTopColor: c.border }}
          onPress={onAssignCharacter}
          activeOpacity={0.6}
        >
          <Ionicons name="people-outline" size={13} color={c.textMuted} />
          <Text className="text-xs font-medium flex-1" style={{ color: actionColor }}>
            Manage my characters
          </Text>
          <Ionicons name="chevron-forward" size={12} color={actionColor} />
        </TouchableOpacity>
      )}
    </View>
  )
}
