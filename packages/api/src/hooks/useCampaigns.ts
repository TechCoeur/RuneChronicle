import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import type {
  Campaign,
  CampaignStatus,
  CampaignWithDM,
  CreateCampaignInput,
  UpdateCampaignInput,
} from '@runechronicle/types'
import { supabase } from '../client'
import {
  getCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  updateCampaignStatus,
  deleteCampaign,
  uploadCampaignImage,
} from '../campaigns'

export const campaignKeys = {
  all: ['campaigns'] as const,
  detail: (id: string) => ['campaigns', id] as const,
}

export function useCampaigns() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: campaignKeys.all,
    queryFn: getCampaigns,
  })

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('campaigns-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'campaigns' },
        () => { queryClient.invalidateQueries({ queryKey: campaignKeys.all }) }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [queryClient])

  return query
}

export function useCampaign(id: string) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: campaignKeys.detail(id),
    queryFn: () => getCampaign(id),
    enabled: !!id,
  })

  useEffect(() => {
    const channel = supabase
      .channel(`campaign-${id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'campaigns', filter: `id=eq.${id}` },
        () => {
          queryClient.invalidateQueries({ queryKey: campaignKeys.detail(id) })
          queryClient.invalidateQueries({ queryKey: campaignKeys.all })
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [id, queryClient])

  return query
}

export function useCreateCampaign() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateCampaignInput) => createCampaign(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignKeys.all })
    },
  })
}

export function useUpdateCampaign() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateCampaignInput }) =>
      updateCampaign(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: campaignKeys.detail(data.id) })
      queryClient.invalidateQueries({ queryKey: campaignKeys.all })
    },
  })
}

export function useUpdateCampaignStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: CampaignStatus }) =>
      updateCampaignStatus(id, status),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: campaignKeys.detail(data.id) })
      queryClient.invalidateQueries({ queryKey: campaignKeys.all })
    },
  })
}

export function useDeleteCampaign() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignKeys.all })
    },
  })
}

export function useUploadCampaignImage() {
  return useMutation({
    mutationFn: ({
      campaignId,
      uri,
      filename,
    }: {
      campaignId: string
      uri: string
      filename: string
    }) => uploadCampaignImage(campaignId, uri, filename),
  })
}
