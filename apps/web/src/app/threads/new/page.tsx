import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCategories } from '@/lib/forum'
import { submitThread } from '@/lib/actions'
import { createClient } from '@/lib/supabase/server'

interface Props {
  searchParams: Promise<{ category?: string }>
}

export default async function NewThreadPage({ searchParams }: Props) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/sign-in')

  const { category: defaultSlug } = await searchParams
  const categories = await getCategories()
  const defaultCategory = categories.find((c) => c.slug === defaultSlug) ?? categories[0]

  const submitThreadAction = submitThread.bind(null, defaultCategory?.slug ?? 'general')

  return (
    <div className="max-w-2xl mx-auto">
      <nav className="text-sm text-muted mb-6 flex items-center gap-2">
        <Link href="/">Forum</Link>
        <span>›</span>
        <span className="text-amber-200">New Thread</span>
      </nav>

      <h1 className="text-2xl font-display text-amber-100 mb-6">Start a New Thread</h1>

      <form action={submitThreadAction} className="card p-6 space-y-5">
        <input type="hidden" name="category_id" value={defaultCategory?.id} />

        <div>
          <label className="block text-sm text-amber-200 mb-1.5">Category</label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <label key={cat.id} className="cursor-pointer">
                <input
                  type="radio"
                  name="category_id"
                  value={cat.id}
                  defaultChecked={cat.id === defaultCategory?.id}
                  className="sr-only peer"
                />
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-rune-border text-sm
                  text-muted transition-all peer-checked:border-gold/60 peer-checked:bg-gold/10 peer-checked:text-amber-200
                  hover:border-gold/40 hover:text-amber-300">
                  {cat.icon} {cat.name}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="title" className="block text-sm text-amber-200 mb-1.5">Title</label>
          <input
            id="title"
            name="title"
            type="text"
            required
            placeholder="Give your thread a clear title..."
            className="input"
          />
        </div>

        <div>
          <label htmlFor="body" className="block text-sm text-amber-200 mb-1.5">Body</label>
          <textarea
            id="body"
            name="body"
            required
            rows={8}
            placeholder="Share your thoughts in detail..."
            className="textarea"
          />
        </div>

        <div className="flex justify-end gap-3">
          <Link href="/" className="btn-ghost">Cancel</Link>
          <button type="submit" className="btn-primary">Post Thread</button>
        </div>
      </form>
    </div>
  )
}
