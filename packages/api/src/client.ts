import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? ''
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? ''

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[RuneChronicle] Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY. ' +
    'Set these in apps/expo/.env.local'
  )
}

// In Tauri production builds the WebView origin is tauri://localhost, which
// triggers WKWebView CORS restrictions for cross-origin fetch. Route all
// Supabase requests through Tauri's native HTTP layer instead, which bypasses
// the WebView's CORS enforcement entirely.
function isTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
}

async function tauriFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  // Dynamic import so the module is never loaded outside Tauri, avoiding
  // bundler errors in environments where the optional package is absent.
  const { fetch: nativeFetch } = await import('@tauri-apps/plugin-http')
  return nativeFetch(input as Parameters<typeof nativeFetch>[0], init) as Promise<Response>
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    fetch: isTauri() ? tauriFetch : undefined,
  },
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
