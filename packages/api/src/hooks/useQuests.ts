import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type {
  CreateQuestInput, UpdateQuestInput,
  CreateStoryArcInput, UpdateStoryArcInput,
  CreateTimelineEventInput,
} from '@runechronicle/types'
import {
  getQuests, getQuest, createQuest, updateQuest, deleteQuest,
  getStoryArcs, createStoryArc, updateStoryArc,
  getTimeline, createTimelineEvent, deleteTimelineEvent,
} from '../quests'

export const questKeys = {
  all: (campaignId: string) => ['quests', campaignId] as const,
  detail: (id: string) => ['quests', 'detail', id] as const,
  arcs: (campaignId: string) => ['story-arcs', campaignId] as const,
  timeline: (campaignId: string) => ['timeline', campaignId] as const,
}

export function useQuests(campaignId: string) {
  return useQuery({
    queryKey: questKeys.all(campaignId),
    queryFn: () => getQuests(campaignId),
    enabled: !!campaignId,
  })
}

export function useQuest(id: string) {
  return useQuery({
    queryKey: questKeys.detail(id),
    queryFn: () => getQuest(id),
    enabled: !!id,
  })
}

export function useCreateQuest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateQuestInput) => createQuest(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: questKeys.all(data.campaign_id) })
    },
  })
}

export function useUpdateQuest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateQuestInput }) => updateQuest(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: questKeys.detail(data.id) })
      queryClient.invalidateQueries({ queryKey: questKeys.all(data.campaign_id) })
    },
  })
}

export function useDeleteQuest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, campaignId }: { id: string; campaignId: string }) => deleteQuest(id),
    onSuccess: (_data, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: questKeys.all(campaignId) })
    },
  })
}

export function useStoryArcs(campaignId: string) {
  return useQuery({
    queryKey: questKeys.arcs(campaignId),
    queryFn: () => getStoryArcs(campaignId),
    enabled: !!campaignId,
  })
}

export function useCreateStoryArc() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateStoryArcInput) => createStoryArc(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: questKeys.arcs(data.campaign_id) })
    },
  })
}

export function useUpdateStoryArc() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateStoryArcInput }) => updateStoryArc(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: questKeys.arcs(data.campaign_id) })
    },
  })
}

export function useTimeline(campaignId: string) {
  return useQuery({
    queryKey: questKeys.timeline(campaignId),
    queryFn: () => getTimeline(campaignId),
    enabled: !!campaignId,
  })
}

export function useCreateTimelineEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateTimelineEventInput) => createTimelineEvent(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: questKeys.timeline(data.campaign_id) })
    },
  })
}

export function useDeleteTimelineEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, campaignId }: { id: string; campaignId: string }) => deleteTimelineEvent(id),
    onSuccess: (_data, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: questKeys.timeline(campaignId) })
    },
  })
}
