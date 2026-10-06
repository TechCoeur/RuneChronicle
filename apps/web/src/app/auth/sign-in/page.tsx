'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function SignInPage() {
  const [email, setEmail]     = useState('')
  const [sent, setSent]       = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    })

    setLoading(false)
    if (error) setError(error.message)
    else setSent(true)
  }

  if (sent) {
    return (
      <div className="max-w-sm mx-auto text-center py-16">
        <p className="text-5xl mb-4">📧</p>
        <h1 className="text-xl font-display text-amber-100 mb-2">Check your email</h1>
        <p className="text-muted text-sm">
          We sent a magic link to <strong className="text-amber-200">{email}</strong>.
          Click it to sign in.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-sm mx-auto py-16">
      <h1 className="text-2xl font-display text-amber-100 mb-2 text-center">Welcome back</h1>
      <p className="text-muted text-sm text-center mb-8">
        Sign in with the same account you use in the RuneChronicle app.
      </p>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm text-amber-200 mb-1.5">Email address</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="input"
            autoFocus
          />
        </div>

        {error && <p className="text-danger text-sm">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
          {loading ? 'Sending…' : 'Send Magic Link'}
        </button>
      </form>
    </div>
  )
}
