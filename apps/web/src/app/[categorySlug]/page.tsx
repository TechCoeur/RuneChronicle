import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getCategoryBySlug, getThreadsByCategory } from '@/lib/forum'
import { TimeAgo } from '@/components/TimeAgo'
import { UserAvatar } from '@/components/UserAvatar'
import type { ForumThreadWithAuthor } from '@runechronicle/types'

export const revalidate = 30

interface Props { params: Promise<{ categorySlug: string }> }

export async function generateMetadata({ params }: Props) {
  const { categorySlug } = await params
  const cat = await getCategoryBySlug(categorySlug)
  return { title: cat?.name ?? 'Category' }
}

export default async function CategoryPage({ params }: Props) {
  const { categorySlug } = await params
  const [category, threads] = await Promise.all([
    getCategoryBySlug(categorySlug),
    getCategoryBySlug(categorySlug).then((c) =>
      c ? getThreadsByCategory(c.id) : [],
    ),
  ])

  if (!category) notFound()

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="text-sm text-muted mb-6 flex items-center gap-2">
        <Link href="/">Forum</Link>
        <span>›</span>
        <span className="text-amber-200">{category.name}</span>
      </nav>

      <div className="flex items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{category.icon}</span>
          <h1 className="text-2xl font-display text-amber-100">{category.name}</h1>
        </div>
        <Link href={`/threads/new?category=${categorySlug}`} className="btn-primary">
          + New Thread
        </Link>
      </div>

      {threads.length === 0 ? (
        <div className="card p-12 text-center text-muted">
          <p className="text-4xl mb-3">📜</p>
          <p>No threads yet. Be the first to start a discussion!</p>
        </div>
      ) : (
        <div className="divide-y divide-rune-border border border-rune-border rounded-lg overflow-hidden">
          {threads.map((thread: ForumThreadWithAuthor) => {
            const author = thread.author
            const reactionCount = thread.reactions.length
            return (
              <Link
                key={thread.id}
                href={`/${categorySlug}/${thread.id}`}
                className="flex items-start gap-4 p-4 bg-rune-surface hover:bg-rune-border/30 transition-colors no-underline group"
              >
                <UserAvatar
                  username={author.username}
                  displayName={author.display_name}
                  avatarUrl={author.avatar_url}
                  size={40}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    {thread.is_pinned && (
                      <span className="badge bg-gold/20 text-gold border border-gold/30">📌 Pinned</span>
                    )}
                    {thread.is_locked && (
                      <span className="badge bg-muted/20 text-muted border border-muted/30">🔒 Locked</span>
                    )}
                    <span className="text-amber-100 font-medium group-hover:text-gold transition-colors line-clamp-1">
                      {thread.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted">
                    <span>{author.display_name ?? author.username}</span>
                    <span>·</span>
                    <TimeAgo date={thread.created_at} />
                    {thread.post_count > 0 && (
                      <>
                        <span>·</span>
                        <span>{thread.post_count} {thread.post_count === 1 ? 'reply' : 'replies'}</span>
                      </>
                    )}
                    {reactionCount > 0 && (
                      <>
                        <span>·</span>
                        <span>{reactionCount} reactions</span>
                      </>
                    )}
                  </div>
                </div>
                {thread.last_post_at && (
                  <div className="text-right flex-shrink-0 hidden sm:block">
                    <p className="text-xs text-muted">Last reply</p>
                    <TimeAgo date={thread.last_post_at} />
                  </div>
                )}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
