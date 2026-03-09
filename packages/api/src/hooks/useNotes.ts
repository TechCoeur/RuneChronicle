import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { CreateNoteInput, UpdateNoteInput } from '@runechronicle/types'
import { getNotes, getNote, createNote, updateNote, deleteNote } from '../notes'

export const noteKeys = {
  all: (campaignId: string) => ['notes', campaignId] as const,
  detail: (id: string) => ['notes', 'detail', id] as const,
}

export function useNotes(campaignId: string) {
  return useQuery({
    queryKey: noteKeys.all(campaignId),
    queryFn: () => getNotes(campaignId),
    enabled: !!campaignId,
  })
}

export function useNote(id: string) {
  return useQuery({
    queryKey: noteKeys.detail(id),
    queryFn: () => getNote(id),
    enabled: !!id,
  })
}

export function useCreateNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateNoteInput) => createNote(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: noteKeys.all(data.campaign_id) })
    },
  })
}

export function useUpdateNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateNoteInput }) =>
      updateNote(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: noteKeys.detail(data.id) })
      queryClient.invalidateQueries({ queryKey: noteKeys.all(data.campaign_id) })
    },
  })
}

export function useDeleteNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, campaignId }: { id: string; campaignId: string }) => deleteNote(id),
    onSuccess: (_data, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: noteKeys.all(campaignId) })
    },
  })
}
