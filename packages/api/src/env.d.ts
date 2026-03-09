// Declares the subset of `process.env` used by the API package.
// Metro (Expo) and most bundlers inject `process` at runtime; this file
// lets TypeScript know about it without pulling in all of @types/node.
declare const process: {
  env: {
    EXPO_PUBLIC_SUPABASE_URL?: string
    EXPO_PUBLIC_SUPABASE_ANON_KEY?: string
    [key: string]: string | undefined
  }
}
