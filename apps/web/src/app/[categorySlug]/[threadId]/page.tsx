import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getThread, getPostsByThread, getCategoryBySlug } from '@/lib/forum'
import { submitPost } from '@/lib/actions'
import { TimeAgo } from '@/components/TimeAgo'
import { UserAvatar } from '@/components/UserAvatar'
import { ReactionBar } from '@/components/ReactionBar'
import { ThreadModActions, PostModActions } from '@/components/ModActions'
import type { ForumPostWithAuthor } from '@runechronicle/types'

export const revalidate = 0

interface Props {
  params: Promise<{ categorySlug: string; threadId: string }>
}

export async function generateMetadata({ params }: Props) {
  const { threadId } = await params
  const thread = await getThread(threadId)
  return { title: thread?.title ?? 'Thread' }
}

export default async function ThreadPage({ params }: Props) {
  const { categorySlug, threadId } = await params

  const [thread, posts, supabase] = await Promise.all([
    getThread(threadId),
    getPostsByThread(threadId),
    createClient(),
  ])

  if (!thread) notFound()

  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = user
    ? await supabase.from('profiles').select('forum_role').eq('id', user.id).single()
    : { data: null }

  const isMod = profile?.forum_role === 'mod' || profile?.forum_role === 'admin'
  const isAuthor = user?.id === thread.author_id

  const submitPostAction = submitPost.bind(null, threadId, categorySlug)

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="text-sm text-muted mb-6 flex items-center gap-2 flex-wrap">
        <Link href="/">Forum</Link>
        <span>›</span>
        <Link href={`/${categorySlug}`}>{thread.category.name}</Link>
        <span>›</span>
        <span className="text-amber-200 line-clamp-1">{thread.title}</span>
      </nav>

      {/* Thread header */}
      <div className="card p-6 mb-4">
        <div className="flex items-center gap-2 flex-wrap mb-3">
          {thread.is_pinned && (
            <span className="badge bg-gold/20 text-gold border border-gold/30">📌 Pinned</span>
          )}
          {thread.is_locked && (
            <span className="badge bg-muted/20 text-muted border border-muted/30">🔒 Locked — no new replies</span>
          )}
        </div>

        <h1 className="text-2xl font-display text-amber-100 mb-4">{thread.title}</h1>

        <div className="flex items-start gap-3">
          <UserAvatar
            username={thread.author.username}
            displayName={thread.author.display_name}
            avatarUrl={thread.author.avatar_url}
            size={40}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-amber-200 text-sm font-medium">
                {thread.author.display_name ?? thread.author.username}
              </span>
              <TimeAgo date={thread.created_at} />
            </div>
            <div className="text-amber-100/90 leading-relaxed whitespace-pre-wrap">{thread.body}</div>
            <ReactionBar threadId={thread.id} initialReactions={thread.reactions} />
          </div>
        </div>

        {(isMod || isAuthor) && (
          <div className="mt-4 pt-4 border-t border-rune-border">
            {isMod && (
              <ThreadModActions
                threadId={thread.id}
                isPinned={thread.is_pinned}
                isLocked={thread.is_locked}
              />
            )}
          </div>
        )}
      </div>

      {/* Posts */}
      {posts.length > 0 && (
        <div className="space-y-3 mb-4">
          {posts.map((post: ForumPostWithAuthor, i: number) => (
            <div key={post.id} className="card p-5">
              <div className="flex items-start gap-3">
                <UserAvatar
                  username={post.author.username}
                  displayName={post.author.display_name}
                  avatarUrl={post.author.avatar_url}
                  size={36}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-amber-200 text-sm font-medium">
                        {post.author.display_name ?? post.author.username}
                      </span>
                      <TimeAgo date={post.created_at} />
                      <span className="text-muted/50 text-xs">#{i + 1}</span>
                    </div>
                    {(isMod || user?.id === post.author_id) && (
                      <PostModActions postId={post.id} />
                    )}
                  </div>
                  <div className="text-amber-100/90 leading-relaxed whitespace-pre-wrap">{post.body}</div>
                  <ReactionBar postId={post.id} initialReactions={post.reactions} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reply form */}
      {!thread.is_locked ? (
        user ? (
          <div className="card p-5">
            <h2 className="text-sm font-medium text-amber-200 mb-3">Leave a Reply</h2>
            <form action={submitPostAction} className="space-y-3">
              <textarea
                name="body"
                required
                placeholder="Share your thoughts..."
                className="textarea"
                rows={4}
              />
              <div className="flex justify-end">
                <button type="submit" className="btn-primary">Post Reply</button>
              </div>
            </form>
          </div>
        ) : (
          <div className="card p-6 text-center text-muted">
            <Link href="/auth/sign-in" className="text-gold">Sign in</Link> to leave a reply.
          </div>
        )
      ) : (
        <div className="card p-4 text-center text-muted text-sm">
          🔒 This thread is locked. No new replies can be posted.
        </div>
      )}
    </div>
  )
}
