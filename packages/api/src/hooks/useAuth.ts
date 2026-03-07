import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { Profile } from '@runechronicle/types'
import { supabase } from '../client'
import { getProfile } from '../profiles'
import { onAuthStateChange } from '../auth'

export interface AuthState {
  session: Session | null
  profile: Profile | null
  isLoading: boolean
}

export function useAuth(): AuthState {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Initial session
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      if (data.session?.user) {
        getProfile(data.session.user.id).then(setProfile).catch(console.error)
      }
      setIsLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = onAuthStateChange(async (event, newSession) => {
      setSession(newSession)
      if (newSession?.user) {
        const p = await getProfile(newSession.user.id).catch(() => null)
        setProfile(p)
      } else {
        setProfile(null)
      }
      setIsLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  return { session, profile, isLoading }
}
