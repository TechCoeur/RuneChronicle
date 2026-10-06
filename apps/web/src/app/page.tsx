import Link from 'next/link'
import { getCategories } from '@/lib/forum'

export const revalidate = 60

export default async function HomePage() {
  const categories = await getCategories()

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display text-gold mb-2">Community Forum</h1>
        <p className="text-muted">
          Discuss the game, share ideas, report bugs, and connect with fellow adventurers.
        </p>
      </div>

      {categories.length === 0 && (
        <div className="card p-6 mb-6 border-gold/30 bg-gold/5">
          <p className="text-gold font-medium mb-1">⚠ Migration required</p>
          <p className="text-muted text-sm">
            The forum tables haven&apos;t been created yet. Run{' '}
            <code className="bg-rune px-1 py-0.5 rounded text-amber-200 text-xs">
              supabase db push
            </code>{' '}
            (or apply <code className="bg-rune px-1 py-0.5 rounded text-amber-200 text-xs">021_forum.sql</code>)
            in your Supabase project to get started.
          </p>
        </div>
      )}

      <div className="grid gap-3" data-testid="category-list">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/${cat.slug}`}
            className="card p-5 flex items-start gap-4 hover:border-gold/40 transition-colors no-underline group"
          >
            <div className="text-3xl w-10 text-center flex-shrink-0">{cat.icon}</div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-display text-amber-100 group-hover:text-gold transition-colors mb-1">
                {cat.name}
              </h2>
              {cat.description && (
                <p className="text-muted text-sm">{cat.description}</p>
              )}
            </div>
            <div className="text-muted text-xl flex-shrink-0">›</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
