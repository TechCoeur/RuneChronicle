import type {
  ForumCategory,
  ForumThreadWithAuthor,
  ForumPostWithAuthor,
  CreateThreadInput,
  CreatePostInput,
} from '@runechronicle/types'
import { createClient } from './supabase/server'

// ─── Categories ──────────────────────────────────────────────────────────────

export async function getCategories(): Promise<ForumCategory[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('forum_categories')
    .select('*')
    .order('sort_order')
  if (error) return []
  return data ?? []
}

export async function getCategoryBySlug(slug: string): Promise<ForumCategory | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('forum_categories')
    .select('*')
    .eq('slug', slug)
    .single()
  if (error) return null
  return data
}

// ─── Threads ─────────────────────────────────────────────────────────────────

const THREAD_SELECT = `
  *,
  author:profiles!forum_threads_author_id_fkey(id, username, display_name, avatar_url),
  category:forum_categories!forum_threads_category_id_fkey(id, name, slug),
  reactions:forum_reactions(*)
`

export async function getThreadsByCategory(categoryId: string): Promise<ForumThreadWithAuthor[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('forum_threads')
    .select(THREAD_SELECT)
    .eq('category_id', categoryId)
    .is('deleted_at', null)
    .order('is_pinned', { ascending: false })
    .order('last_post_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
  if (error) return []
  return (data ?? []) as ForumThreadWithAuthor[]
}

export async function getThread(id: string): Promise<ForumThreadWithAuthor | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('forum_threads')
    .select(THREAD_SELECT)
    .eq('id', id)
    .is('deleted_at', null)
    .single()
  if (error) return null
  return data as ForumThreadWithAuthor
}

export async function searchThreads(query: string): Promise<ForumThreadWithAuthor[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('forum_threads')
    .select(THREAD_SELECT)
    .is('deleted_at', null)
    .textSearch('search_tsv', query, { type: 'websearch' })
    .order('created_at', { ascending: false })
    .limit(30)
  if (error) return []
  return (data ?? []) as ForumThreadWithAuthor[]
}

// ─── Posts ───────────────────────────────────────────────────────────────────

const POST_SELECT = `
  *,
  author:profiles!forum_posts_author_id_fkey(id, username, display_name, avatar_url),
  reactions:forum_reactions(*)
`

export async function getPostsByThread(threadId: string): Promise<ForumPostWithAuthor[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('forum_posts')
    .select(POST_SELECT)
    .eq('thread_id', threadId)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })
  if (error) return []
  return (data ?? []) as ForumPostWithAuthor[]
}

// ─── Mutations (called from Server Actions / Route Handlers) ─────────────────

export async function createThread(input: CreateThreadInput) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data, error } = await supabase
    .from('forum_threads')
    .insert({ ...input, author_id: user.id })
    .select('id')
    .single()
  if (error) throw error
  return data
}

export async function createPost(input: CreatePostInput) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data, error } = await supabase
    .from('forum_posts')
    .insert({ ...input, author_id: user.id })
    .select('id')
    .single()
  if (error) throw error
  return data
}

export async function softDeleteThread(id: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('forum_threads')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

export async function softDeletePost(id: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('forum_posts')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

export async function pinThread(id: string, pinned: boolean) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('forum_threads')
    .update({ is_pinned: pinned })
    .eq('id', id)
  if (error) throw error
}

export async function lockThread(id: string, locked: boolean) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('forum_threads')
    .update({ is_locked: locked })
    .eq('id', id)
  if (error) throw error
}
