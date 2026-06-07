import Link from 'next/link'
import { searchThreads } from '@/lib/forum'
import { TimeAgo } from '@/components/TimeAgo'

interface Props {
  searchParams: Promise<{ q?: string }>
}

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams
  const query = q?.trim() ?? ''
  const results = query.length >= 2 ? await searchThreads(query) : []

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-display text-amber-100 mb-6">Search</h1>

      <form className="flex gap-2 mb-8">
        <input
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Search threads..."
          className="input flex-1"
          autoFocus
        />
        <button type="submit" className="btn-primary">Search</button>
      </form>

      {query.length >= 2 ? (
        results.length === 0 ? (
          <p className="text-muted text-center py-8">No results for &quot;{query}&quot;</p>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted">{results.length} result{results.length !== 1 ? 's' : ''} for &quot;{query}&quot;</p>
            {results.map((thread) => (
              <Link
                key={thread.id}
                href={`/${thread.category.slug}/${thread.id}`}
                className="card p-4 block hover:border-gold/40 transition-colors no-underline group"
              >
                <div className="flex items-center gap-2 text-xs text-muted mb-1">
                  <span>{thread.category.name}</span>
                  <span>·</span>
                  <TimeAgo date={thread.created_at} />
                </div>
                <h2 className="text-amber-100 font-medium group-hover:text-gold transition-colors mb-1">
                  {thread.title}
                </h2>
                <p className="text-muted text-sm line-clamp-2">{thread.body}</p>
              </Link>
            ))}
          </div>
        )
      ) : query.length > 0 ? (
        <p className="text-muted text-sm">Type at least 2 characters to search.</p>
      ) : null}
    </div>
  )
}
