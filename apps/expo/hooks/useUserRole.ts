import { useAuth, useCampaignMembers } from '@runechronicle/api'
import type { MemberRole } from '@runechronicle/types'

export function useUserRole(campaignId: string) {
  const { session } = useAuth()
  const { data: members = [], isLoading } = useCampaignMembers(campaignId)

  const myMember = members.find(
    (m) => m.user_id === session?.user?.id && m.status === 'active'
  )
  const role: MemberRole = myMember?.role ?? 'player'
  const isDM = role === 'dungeon_master'

  return {
    role,
    isDM,
    isPlayer: !isDM,
    isLoading,
    memberId: myMember?.id ?? null,
  }
}
