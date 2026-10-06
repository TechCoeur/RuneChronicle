import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { Campaign, CampaignWithDM } from '@runechronicle/types'

// vi.hoisted runs before module imports, so the mock is ready when vi.mock factory fires
const { mockSupabase, makeBuilder } = vi.hoisted(() => {
  function makeBuilder(resolution: { data: unknown; error: unknown } = { data: null, error: null }) {
    const resolved = Promise.resolve(resolution)
    const b: Record<string, unknown> = {
      then: resolved.then.bind(resolved),
      catch: resolved.catch.bind(resolved),
      finally: resolved.finally.bind(resolved),
    }
    ;['select', 'insert', 'update', 'delete', 'upsert', 'eq', 'neq', 'is', 'in',
      'or', 'order', 'limit', 'filter', 'not'].forEach((m) => {
      b[m] = vi.fn().mockReturnValue(b)
    })
    b.single = vi.fn().mockResolvedValue(resolution)
    b.maybeSingle = vi.fn().mockResolvedValue(resolution)
    return b
  }

  const mockSupabase = {
    from: vi.fn().mockReturnValue(makeBuilder()),
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
    },
    channel: vi.fn().mockReturnValue({ on: vi.fn().mockReturnThis(), subscribe: vi.fn().mockReturnThis() }),
    removeChannel: vi.fn().mockResolvedValue(undefined),
  }

  return { mockSupabase, makeBuilder }
})

vi.mock('../client', () => ({ supabase: mockSupabase }))

import { getCampaigns, getCampaign, createCampaign, updateCampaignStatus, deleteCampaign } from '../campaigns'

const baseCampaign: Campaign = {
  id: 'camp-1',
  name: 'The Lost Mines',
  description: null,
  image_url: null,
  status: 'draft',
  created_by: 'user-1',
  dungeon_master_id: 'user-1',
  started_at: null,
  ended_at: null,
  archived_at: null,
  settings: {},
  deleted_at: null,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
}

const dmProfile = {
  id: 'user-1', username: 'dm', display_name: 'The DM', avatar_url: null,
  theme_key: null as null, dark_mode: null, created_at: '', updated_at: '',
}

const campaignWithDM: CampaignWithDM = { ...baseCampaign, dungeon_master: dmProfile }

beforeEach(() => {
  vi.clearAllMocks()
  mockSupabase.from.mockReturnValue(makeBuilder({ data: [], error: null }))
  mockSupabase.rpc.mockResolvedValue({ data: null, error: null })
  mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: null })
})

// ─── getCampaigns ─────────────────────────────────────────────────────────────

describe('getCampaigns', () => {
  it('returns campaigns from Supabase', async () => {
    mockSupabase.from.mockReturnValue(makeBuilder({ data: [campaignWithDM], error: null }))

    const result = await getCampaigns()

    expect(mockSupabase.from).toHaveBeenCalledWith('campaigns')
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('The Lost Mines')
  })

  it('returns empty array when no campaigns exist', async () => {
    const result = await getCampaigns()
    expect(result).toEqual([])
  })

  it('throws when Supabase returns an error', async () => {
    mockSupabase.from.mockReturnValue(makeBuilder({ data: null, error: { message: 'DB error' } }))
    await expect(getCampaigns()).rejects.toMatchObject({ message: 'DB error' })
  })

  it('resolves image_url from settings.cover_image_url when image_url is null', async () => {
    const row = { ...campaignWithDM, image_url: null, settings: { cover_image_url: 'https://cdn.example.com/cover.jpg' } }
    mockSupabase.from.mockReturnValue(makeBuilder({ data: [row], error: null }))

    const [result] = await getCampaigns()
    expect(result.image_url).toBe('https://cdn.example.com/cover.jpg')
  })

  it('prefers image_url over settings.cover_image_url', async () => {
    const row = { ...campaignWithDM, image_url: 'https://cdn.example.com/direct.jpg', settings: { cover_image_url: 'https://cdn.example.com/settings.jpg' } }
    mockSupabase.from.mockReturnValue(makeBuilder({ data: [row], error: null }))

    const [result] = await getCampaigns()
    expect(result.image_url).toBe('https://cdn.example.com/direct.jpg')
  })
})

// ─── getCampaign ──────────────────────────────────────────────────────────────

describe('getCampaign', () => {
  it('returns a single campaign by id', async () => {
    const builder = makeBuilder({ data: campaignWithDM, error: null })
    mockSupabase.from.mockReturnValue(builder)

    const result = await getCampaign('camp-1')

    expect(result.id).toBe('camp-1')
    expect(builder.eq).toHaveBeenCalledWith('id', 'camp-1')
    expect(builder.single).toHaveBeenCalled()
  })

  it('throws when campaign is not found', async () => {
    const builder = makeBuilder({ data: null, error: { message: 'not found', code: 'PGRST116' } })
    mockSupabase.from.mockReturnValue(builder)

    await expect(getCampaign('missing')).rejects.toMatchObject({ code: 'PGRST116' })
  })
})

// ─── createCampaign ───────────────────────────────────────────────────────────

describe('createCampaign', () => {
  it('throws when user is not authenticated', async () => {
    await expect(createCampaign({ name: 'New Campaign' })).rejects.toThrow('Not authenticated')
  })

  it('inserts campaign and auto-adds creator as dungeon_master member', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null })
    const insertBuilder = makeBuilder({ data: { ...baseCampaign, id: 'new-camp' }, error: null })
    mockSupabase.from.mockReturnValue(insertBuilder)

    const result = await createCampaign({ name: 'New Campaign' })

    expect(result.id).toBe('new-camp')
    expect(mockSupabase.from).toHaveBeenCalledWith('campaigns')
    expect(mockSupabase.from).toHaveBeenCalledWith('campaign_members')
  })

  it('uses provided dungeon_master_id instead of current user', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null })
    const insertBuilder = makeBuilder({ data: baseCampaign, error: null })
    mockSupabase.from.mockReturnValue(insertBuilder)

    await createCampaign({ name: 'Campaign', dungeon_master_id: 'other-dm' })

    expect(insertBuilder.insert).toHaveBeenCalledWith(
      expect.objectContaining({ dungeon_master_id: 'other-dm' })
    )
  })
})

// ─── updateCampaignStatus ─────────────────────────────────────────────────────

describe('updateCampaignStatus', () => {
  it.each([
    ['active', 'started_at'],
    ['ended', 'ended_at'],
    ['archived', 'archived_at'],
  ] as const)('sets %s timestamp when transitioning to %s status', async (status, field) => {
    const builder = makeBuilder({ data: { ...baseCampaign, status }, error: null })
    mockSupabase.from.mockReturnValue(builder)

    await updateCampaignStatus('camp-1', status)

    expect(builder.update).toHaveBeenCalledWith(
      expect.objectContaining({ [field]: expect.any(String), status })
    )
  })

  it('throws on Supabase error', async () => {
    mockSupabase.from.mockReturnValue(makeBuilder({ data: null, error: { message: 'Update failed' } }))
    await expect(updateCampaignStatus('camp-1', 'active')).rejects.toMatchObject({ message: 'Update failed' })
  })
})

// ─── deleteCampaign ───────────────────────────────────────────────────────────

describe('deleteCampaign', () => {
  it('uses soft_delete_campaign RPC when available', async () => {
    await deleteCampaign('camp-1')

    expect(mockSupabase.rpc).toHaveBeenCalledWith('soft_delete_campaign', { p_campaign_id: 'camp-1' })
    expect(mockSupabase.from).not.toHaveBeenCalled()
  })

  it('falls back to direct update when RPC is missing', async () => {
    mockSupabase.rpc.mockResolvedValue({
      data: null,
      error: { message: 'Could not find the function soft_delete_campaign' },
    })
    const builder = makeBuilder({ data: null, error: null })
    mockSupabase.from.mockReturnValue(builder)

    await deleteCampaign('camp-1')

    expect(builder.update).toHaveBeenCalledWith(
      expect.objectContaining({ deleted_at: expect.any(String) })
    )
  })

  it('re-throws non-missing RPC errors', async () => {
    mockSupabase.rpc.mockResolvedValue({ data: null, error: { message: 'Permission denied' } })
    await expect(deleteCampaign('camp-1')).rejects.toMatchObject({ message: 'Permission denied' })
  })
})
