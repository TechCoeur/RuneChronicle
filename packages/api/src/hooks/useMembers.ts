import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { MemberRole, InviteUserInput } from '@runechronicle/types'
import { supabase } from '../client'
import {
  getCampaignMembers,
  inviteUser,
  removeMember,
  updateMemberRole,
  getPendingInvitations,
  getMyInvitations,
  acceptInvitation,
  declineInvitation,
  cancelInvitation,
  joinPublicCampaign,
} from '../members'

export const memberKeys = {
  members: (campaignId: string) => ['members', campaignId] as const,
  invitations: (campaignId: string) => ['invitations', campaignId] as const,
  myInvitations: ['myInvitations'] as const,
}

export function useCampaignMembers(campaignId: string) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: memberKeys.members(campaignId),
    queryFn: () => getCampaignMembers(campaignId),
    enabled: !!campaignId,
  })

  useEffect(() => {
    const channel = supabase
      .channel(`members-${campaignId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'campaign_members',
          filter: `campaign_id=eq.${campaignId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: memberKeys.members(campaignId) })
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [campaignId, queryClient])

  return query
}

export function usePendingInvitations(campaignId: string) {
  return useQuery({
    queryKey: memberKeys.invitations(campaignId),
    queryFn: () => getPendingInvitations(campaignId),
    enabled: !!campaignId,
  })
}

export function useMyInvitations() {
  return useQuery({
    queryKey: memberKeys.myInvitations,
    queryFn: () => getMyInvitations(),
  })
}

export function useInviteUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: InviteUserInput) => inviteUser(input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: memberKeys.invitations(variables.campaign_id),
      })
    },
  })
}

export function useRemoveMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ campaignId, userId }: { campaignId: string; userId: string }) =>
      removeMember(campaignId, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: memberKeys.members(variables.campaignId),
      })
    },
  })
}

export function useUpdateMemberRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      campaignId,
      userId,
      role,
    }: {
      campaignId: string
      userId: string
      role: MemberRole
    }) => updateMemberRole(campaignId, userId, role),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: memberKeys.members(variables.campaignId),
      })
    },
  })
}

export function useCancelInvitation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ invitationId, campaignId }: { invitationId: string; campaignId: string }) =>
      cancelInvitation(invitationId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: memberKeys.invitations(variables.campaignId),
      })
    },
  })
}

export function useJoinPublicCampaign() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ campaignId }: { campaignId: string }) => joinPublicCampaign(campaignId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: memberKeys.members(variables.campaignId) })
      queryClient.invalidateQueries({ queryKey: ['campaigns'] })
      queryClient.invalidateQueries({ queryKey: ['campaigns', variables.campaignId] })
    },
  })
}

export function useAcceptInvitation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ token }: { token: string }) => acceptInvitation(token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberKeys.myInvitations })
      queryClient.invalidateQueries({ queryKey: ['campaigns'] })
    },
  })
}

export function useDeclineInvitation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ token }: { token: string }) => declineInvitation(token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberKeys.myInvitations })
    },
  })
}
