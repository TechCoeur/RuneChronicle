import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? ''
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? ''

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[RuneChronicle] Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY. ' +
    'Set these in apps/expo/.env.local'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    // Must be false: with true, Supabase exchanges ?code= and strips it from
    // the URL via history.replaceState before the React callback component
    // mounts, so the component's useEffect sees no code and shows an error.
    // The /auth/callback page handles the exchange manually instead.
    detectSessionInUrl: false,
    // Bypass the Web Locks API to avoid "lock stolen" errors when multiple
    // tabs or re-renders race over the session. Safe for a single-client app.
    lock: async (_name, _acquireTimeout, fn) => fn(),
  },
})
