import type {
  GameMap,
  MapPin,
  CreateMapInput,
  UpdateMapInput,
  CreateMapPinInput,
  UpdateMapPinInput,
} from '@runechronicle/types'
import { supabase } from './client'

export async function getMaps(campaignId: string): Promise<GameMap[]> {
  const { data, error } = await supabase
    .from('maps')
    .select('*')
    .eq('campaign_id', campaignId)
    .order('name')

  if (error) throw error
  return (data ?? []) as GameMap[]
}

export async function getMap(id: string): Promise<GameMap> {
  const { data, error } = await supabase
    .from('maps')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data as GameMap
}

export async function createMap(input: CreateMapInput): Promise<GameMap> {
  const { data, error } = await supabase
    .from('maps')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as GameMap
}

export async function updateMap(id: string, input: UpdateMapInput): Promise<GameMap> {
  const { data, error } = await supabase
    .from('maps')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as GameMap
}

export async function deleteMap(id: string): Promise<void> {
  const { error } = await supabase.from('maps').delete().eq('id', id)
  if (error) throw error
}

export async function uploadMapImage(
  campaignId: string,
  uri: string,
  filename: string
): Promise<string> {
  const response = await fetch(uri)
  const blob = await response.blob()
  const arrayBuffer = await blob.arrayBuffer()
  const fileData = new Uint8Array(arrayBuffer)

  const path = `${campaignId}/${Date.now()}_${filename}`
  const { error } = await supabase.storage
    .from('maps')
    .upload(path, fileData, { contentType: blob.type, upsert: false })

  if (error) throw error

  const { data } = supabase.storage.from('maps').getPublicUrl(path)
  return data.publicUrl
}

// ─── Map Pins ─────────────────────────────────────────────────────────────────

export async function getMapPins(mapId: string): Promise<MapPin[]> {
  const { data, error } = await supabase
    .from('map_pins')
    .select('*')
    .eq('map_id', mapId)
    .order('created_at')

  if (error) throw error
  return (data ?? []) as MapPin[]
}

export async function addMapPin(input: CreateMapPinInput): Promise<MapPin> {
  const { data, error } = await supabase
    .from('map_pins')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as MapPin
}

export async function updateMapPin(id: string, input: UpdateMapPinInput): Promise<MapPin> {
  const { data, error } = await supabase
    .from('map_pins')
    .update(input)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as MapPin
}

export async function removeMapPin(id: string): Promise<void> {
  const { error } = await supabase.from('map_pins').delete().eq('id', id)
  if (error) throw error
}
