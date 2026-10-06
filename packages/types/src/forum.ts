import type { Profile } from './index'

export type ForumRole = 'mod' | 'admin'

export interface ForumCategory {
  id: string
  name: string
  slug: string
  description: string | null
  icon: string | null
  sort_order: number
  created_at: string
  thread_count?: number
}

export interface ForumThread {
  id: string
  category_id: string
  author_id: string
  title: string
  body: string
  is_pinned: boolean
  is_locked: boolean
  deleted_at: string | null
  post_count: number
  last_post_at: string | null
  created_at: string
  updated_at: string
}

export interface ForumPost {
  id: string
  thread_id: string
  author_id: string
  body: string
  deleted_at: string | null
  created_at: string
  updated_at: string
}

export interface ForumReaction {
  id: string
  user_id: string
  thread_id: string | null
  post_id: string | null
  emoji: string
  created_at: string
}

// ─── Joined / enriched types ──────────────────────────────────────────────────

export interface ForumThreadWithAuthor extends ForumThread {
  author: Pick<Profile, 'id' | 'username' | 'display_name' | 'avatar_url'>
  category: Pick<ForumCategory, 'id' | 'name' | 'slug'>
  reactions: ForumReaction[]
}

export interface ForumPostWithAuthor extends ForumPost {
  author: Pick<Profile, 'id' | 'username' | 'display_name' | 'avatar_url'>
  reactions: ForumReaction[]
}

// ─── Input types ─────────────────────────────────────────────────────────────

export interface CreateThreadInput {
  category_id: string
  title: string
  body: string
}

export interface CreatePostInput {
  thread_id: string
  body: string
}
