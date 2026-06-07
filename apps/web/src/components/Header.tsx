'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export function Header() {
  const [user, setUser] = useState<User | null>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  async function signOut() {
    await supabase.auth.signOut()
    window.location.href = '/auth/sign-in'
  }

  return (
    <header className="border-b border-rune-border bg-rune-surface sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 no-underline group">
          <span className="text-gold text-xl font-display">⚔</span>
          <span className="font-display text-amber-100 group-hover:text-gold transition-colors">
            RuneChronicle Community
          </span>
        </Link>

        <nav className="flex items-center gap-3 text-sm">
          <Link href="/search" className="text-muted hover:text-amber-200 transition-colors">
            Search
          </Link>
          {user ? (
            <>
              <Link href="/threads/new" className="btn-primary text-xs px-3 py-1.5">
                + New Thread
              </Link>
              <button onClick={signOut} className="text-muted hover:text-amber-200 transition-colors">
                Sign out
              </button>
            </>
          ) : (
            <Link href="/auth/sign-in" className="btn-primary text-xs px-3 py-1.5">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
