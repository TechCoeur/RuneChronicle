import type {
  Quest,
  StoryArc,
  TimelineEvent,
  CreateQuestInput,
  UpdateQuestInput,
  CreateTimelineEventInput,
  CreateStoryArcInput,
  UpdateStoryArcInput,
} from '@runechronicle/types'
import { supabase } from './client'

// ─── Quests ───────────────────────────────────────────────────────────────────

export async function getQuests(campaignId: string): Promise<Quest[]> {
  const { data, error } = await supabase
    .from('quests')
    .select('*')
    .eq('campaign_id', campaignId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as Quest[]
}

export async function getQuest(id: string): Promise<Quest> {
  const { data, error } = await supabase
    .from('quests')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data as Quest
}

export async function createQuest(input: CreateQuestInput): Promise<Quest> {
  const { data, error } = await supabase
    .from('quests')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as Quest
}

export async function updateQuest(id: string, input: UpdateQuestInput): Promise<Quest> {
  const { data, error } = await supabase
    .from('quests')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Quest
}

export async function deleteQuest(id: string): Promise<void> {
  const { error } = await supabase.from('quests').delete().eq('id', id)
  if (error) throw error
}

// ─── Story Arcs ───────────────────────────────────────────────────────────────

export async function getStoryArcs(campaignId: string): Promise<StoryArc[]> {
  const { data, error } = await supabase
    .from('story_arcs')
    .select('*')
    .eq('campaign_id', campaignId)
    .order('created_at')

  if (error) throw error
  return (data ?? []) as StoryArc[]
}

export async function createStoryArc(input: CreateStoryArcInput): Promise<StoryArc> {
  const { data, error } = await supabase
    .from('story_arcs')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as StoryArc
}

export async function updateStoryArc(id: string, input: UpdateStoryArcInput): Promise<StoryArc> {
  const { data, error } = await supabase
    .from('story_arcs')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as StoryArc
}

// ─── Timeline Events ──────────────────────────────────────────────────────────

export async function getTimeline(campaignId: string): Promise<TimelineEvent[]> {
  const { data, error } = await supabase
    .from('timeline_events')
    .select('*')
    .eq('campaign_id', campaignId)
    .order('created_at')

  if (error) throw error
  return (data ?? []) as TimelineEvent[]
}

export async function createTimelineEvent(input: CreateTimelineEventInput): Promise<TimelineEvent> {
  const { data, error } = await supabase
    .from('timeline_events')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as TimelineEvent
}

export async function deleteTimelineEvent(id: string): Promise<void> {
  const { error } = await supabase.from('timeline_events').delete().eq('id', id)
  if (error) throw error
}
