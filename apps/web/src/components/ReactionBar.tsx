'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { ForumReaction } from '@runechronicle/types'

const EMOJIS = ['👍', '❤️', '😂', '😮', '🎲']

interface Props {
  threadId?: string
  postId?: string
  initialReactions: ForumReaction[]
}

type ReactionGroup = Record<string, { count: number; reacted: boolean; ids: string[] }>

export function ReactionBar({ threadId, postId, initialReactions }: Props) {
  const [reactions, setReactions] = useState<ForumReaction[]>(initialReactions)
  const [userId, setUserId] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null))
  }, [])

  const groups = reactions.reduce<ReactionGroup>((acc, r) => {
    if (!acc[r.emoji]) acc[r.emoji] = { count: 0, reacted: false, ids: [] }
    acc[r.emoji].count++
    acc[r.emoji].ids.push(r.id)
    if (r.user_id === userId) acc[r.emoji].reacted = true
    return acc
  }, {})

  async function toggle(emoji: string) {
    if (!userId) return
    const existing = groups[emoji]

    if (existing?.reacted) {
      const mine = reactions.find((r) => r.emoji === emoji && r.user_id === userId)
      if (!mine) return
      setReactions((prev) => prev.filter((r) => r.id !== mine.id))
      await supabase.from('forum_reactions').delete().eq('id', mine.id)
    } else {
      const temp: ForumReaction = {
        id: crypto.randomUUID(),
        user_id: userId,
        thread_id: threadId ?? null,
        post_id: postId ?? null,
        emoji,
        created_at: new Date().toISOString(),
      }
      setReactions((prev) => [...prev, temp])
      const col = threadId ? 'thread_id' : 'post_id'
      const val = threadId ?? postId
      const { data } = await supabase
        .from('forum_reactions')
        .insert({ user_id: userId, [col]: val, emoji })
        .select('id')
        .single()
      if (data) {
        setReactions((prev) => prev.map((r) => (r.id === temp.id ? { ...r, id: data.id } : r)))
      }
    }
  }

  const activeEmojis = Object.keys(groups).filter((e) => groups[e].count > 0)

  return (
    <div className="flex flex-wrap items-center gap-1.5 mt-2">
      {activeEmojis.map((emoji) => {
        const g = groups[emoji]
        return (
          <button
            key={emoji}
            onClick={() => toggle(emoji)}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs transition-all
              ${g.reacted
                ? 'border-gold/60 bg-gold/15 text-amber-200'
                : 'border-rune-border bg-rune hover:border-gold/40 text-amber-300'}`}
          >
            {emoji} <span>{g.count}</span>
          </button>
        )
      })}

      {userId && (
        <div className="relative group">
          <button className="flex items-center justify-center w-6 h-6 rounded-full border border-rune-border bg-rune text-muted hover:border-gold/40 hover:text-amber-300 text-xs transition-all">
            +
          </button>
          <div className="absolute bottom-full left-0 mb-1 hidden group-hover:flex bg-rune-surface border border-rune-border rounded-lg p-1 gap-1 shadow-lg z-10">
            {EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => toggle(e)}
                className="hover:bg-rune rounded p-1 text-base transition-colors"
              >
                {e}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
