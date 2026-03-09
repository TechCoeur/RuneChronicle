import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { CreateSessionInput, UpdateSessionInput } from '@runechronicle/types'
import { getSessions, getSession, createSession, updateSession, deleteSession } from '../sessions'

export const sessionKeys = {
  all: (campaignId: string) => ['sessions', campaignId] as const,
  detail: (id: string) => ['sessions', 'detail', id] as const,
}

export function useSessions(campaignId: string) {
  return useQuery({
    queryKey: sessionKeys.all(campaignId),
    queryFn: () => getSessions(campaignId),
    enabled: !!campaignId,
  })
}

export function useSession(id: string) {
  return useQuery({
    queryKey: sessionKeys.detail(id),
    queryFn: () => getSession(id),
    enabled: !!id,
  })
}

export function useCreateSession() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateSessionInput) => createSession(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.all(data.campaign_id) })
    },
  })
}

export function useUpdateSession() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateSessionInput }) =>
      updateSession(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.detail(data.id) })
      queryClient.invalidateQueries({ queryKey: sessionKeys.all(data.campaign_id) })
    },
  })
}

export function useDeleteSession() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, campaignId }: { id: string; campaignId: string }) => deleteSession(id),
    onSuccess: (_data, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.all(campaignId) })
    },
  })
}
