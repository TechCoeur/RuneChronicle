import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type {
  CreateMapInput, UpdateMapInput,
  CreateMapPinInput, UpdateMapPinInput,
} from '@runechronicle/types'
import {
  getMaps, getMap, createMap, updateMap, deleteMap, uploadMapImage,
  getMapPins, addMapPin, updateMapPin, removeMapPin,
} from '../maps'

export const mapKeys = {
  all: (campaignId: string) => ['maps', campaignId] as const,
  detail: (id: string) => ['maps', 'detail', id] as const,
  pins: (mapId: string) => ['map-pins', mapId] as const,
}

export function useMaps(campaignId: string) {
  return useQuery({
    queryKey: mapKeys.all(campaignId),
    queryFn: () => getMaps(campaignId),
    enabled: !!campaignId,
  })
}

export function useMap(id: string) {
  return useQuery({
    queryKey: mapKeys.detail(id),
    queryFn: () => getMap(id),
    enabled: !!id,
  })
}

export function useCreateMap() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateMapInput) => createMap(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: mapKeys.all(data.campaign_id) })
    },
  })
}

export function useUpdateMap() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMapInput }) => updateMap(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: mapKeys.detail(data.id) })
      queryClient.invalidateQueries({ queryKey: mapKeys.all(data.campaign_id) })
    },
  })
}

export function useDeleteMap() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, campaignId }: { id: string; campaignId: string }) => deleteMap(id),
    onSuccess: (_data, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: mapKeys.all(campaignId) })
    },
  })
}

export function useUploadMapImage() {
  return useMutation({
    mutationFn: ({ campaignId, uri, filename }: { campaignId: string; uri: string; filename: string }) =>
      uploadMapImage(campaignId, uri, filename),
  })
}

export function useMapPins(mapId: string) {
  return useQuery({
    queryKey: mapKeys.pins(mapId),
    queryFn: () => getMapPins(mapId),
    enabled: !!mapId,
  })
}

export function useAddMapPin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateMapPinInput) => addMapPin(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: mapKeys.pins(data.map_id) })
    },
  })
}

export function useUpdateMapPin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, mapId, input }: { id: string; mapId: string; input: UpdateMapPinInput }) =>
      updateMapPin(id, input),
    onSuccess: (_data, { mapId }) => {
      queryClient.invalidateQueries({ queryKey: mapKeys.pins(mapId) })
    },
  })
}

export function useRemoveMapPin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, mapId }: { id: string; mapId: string }) => removeMapPin(id),
    onSuccess: (_data, { mapId }) => {
      queryClient.invalidateQueries({ queryKey: mapKeys.pins(mapId) })
    },
  })
}
