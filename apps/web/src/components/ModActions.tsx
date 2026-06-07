'use client'

import { useTransition } from 'react'
import { pinThread, lockThread, softDeleteThread, softDeletePost } from '@/lib/actions'

interface ThreadProps {
  threadId: string
  isPinned: boolean
  isLocked: boolean
}

export function ThreadModActions({ threadId, isPinned, isLocked }: ThreadProps) {
  const [pending, start] = useTransition()

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <button
        disabled={pending}
        onClick={() => start(() => pinThread(threadId, !isPinned))}
        className="btn-ghost text-xs px-2 py-1"
      >
        {isPinned ? '📌 Unpin' : '📌 Pin'}
      </button>
      <button
        disabled={pending}
        onClick={() => start(() => lockThread(threadId, !isLocked))}
        className="btn-ghost text-xs px-2 py-1"
      >
        {isLocked ? '🔓 Unlock' : '🔒 Lock'}
      </button>
      <button
        disabled={pending}
        onClick={() => {
          if (confirm('Delete this thread? This cannot be undone.')) {
            start(() => softDeleteThread(threadId))
          }
        }}
        className="btn-danger text-xs px-2 py-1"
      >
        🗑 Delete
      </button>
    </div>
  )
}

interface PostProps {
  postId: string
}

export function PostModActions({ postId }: PostProps) {
  const [pending, start] = useTransition()

  return (
    <button
      disabled={pending}
      onClick={() => {
        if (confirm('Delete this post?')) {
          start(() => softDeletePost(postId))
        }
      }}
      className="btn-danger text-xs px-2 py-1"
    >
      🗑 Delete
    </button>
  )
}
