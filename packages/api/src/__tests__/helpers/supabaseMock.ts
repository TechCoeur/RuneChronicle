import { vi } from 'vitest'

/**
 * Creates a chainable Supabase query builder mock.
 *
 * The builder is both chainable AND thenable — `await builder` resolves to
 * `{ data: null, error: null }` by default. Override per-test:
 *
 *   mockSupabase.from.mockReturnValue(makeBuilder({ data: [...], error: null }))
 */
export function makeBuilder(resolution: { data: unknown; error: unknown } = { data: null, error: null }) {
  const resolved = Promise.resolve(resolution)
  const b: Record<string, unknown> = {
    then: resolved.then.bind(resolved),
    catch: resolved.catch.bind(resolved),
    finally: resolved.finally.bind(resolved),
  }
  const chain = () => b
  ;['select', 'insert', 'update', 'delete', 'upsert', 'eq', 'neq', 'is', 'in',
    'or', 'order', 'limit', 'filter', 'not', 'contains', 'ilike'].forEach((m) => {
    b[m] = vi.fn().mockReturnValue(b)
  })
  b.single = vi.fn().mockResolvedValue(resolution)
  b.maybeSingle = vi.fn().mockResolvedValue(resolution)
  return b
}

export function createSupabaseMock() {
  const defaultBuilder = makeBuilder()

  const mock = {
    from: vi.fn().mockReturnValue(defaultBuilder),
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      signInWithOAuth: vi.fn().mockResolvedValue({ data: null, error: null }),
      signInWithOtp: vi.fn().mockResolvedValue({ data: null, error: null }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
      verifyOtp: vi.fn().mockResolvedValue({ data: null, error: null }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
    storage: {
      from: vi.fn().mockReturnValue({
        upload: vi.fn().mockResolvedValue({ data: null, error: null }),
        getPublicUrl: vi.fn().mockReturnValue({ data: { publicUrl: 'https://cdn.example.com/img.jpg' } }),
      }),
    },
    channel: vi.fn().mockReturnValue({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn().mockReturnThis(),
    }),
    removeChannel: vi.fn().mockResolvedValue(undefined),
  }

  return { mock, makeBuilder }
}

export type SupabaseMock = ReturnType<typeof createSupabaseMock>['mock']
