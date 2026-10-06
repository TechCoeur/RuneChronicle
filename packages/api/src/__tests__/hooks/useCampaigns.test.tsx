import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import type { CampaignWithDM } from '@runechronicle/types'

// Hoist mock so it's available when vi.mock factory runs
const { mockSupabase } = vi.hoisted(() => {
  const mockSupabase = {
    from: vi.fn(),
    channel: vi.fn().mockReturnValue({ on: vi.fn().mockReturnThis(), subscribe: vi.fn().mockReturnThis() }),
    removeChannel: vi.fn().mockResolvedValue(undefined),
  }
  return { mockSupabase }
})

vi.mock('../../client', () => ({ supabase: mockSupabase }))

// Mock the underlying API functions so hook tests are isolated from query logic
vi.mock('../../campaigns', () => ({
  getCampaigns: vi.fn(),
  getCampaign: vi.fn(),
  createCampaign: vi.fn(),
  updateCampaign: vi.fn(),
  updateCampaignStatus: vi.fn(),
  deleteCampaign: vi.fn(),
  uploadCampaignImage: vi.fn(),
}))

import * as campaignsApi from '../../campaigns'
import { useCampaigns, useCreateCampaign, useDeleteCampaign, campaignKeys } from '../../hooks/useCampaigns'

const mockCampaign: CampaignWithDM = {
  id: 'camp-1', name: 'The Lost Mines', description: null, image_url: null,
  status: 'draft', created_by: 'user-1', dungeon_master_id: 'user-1',
  started_at: null, ended_at: null, archived_at: null, settings: {}, deleted_at: null,
  created_at: '2024-01-01T00:00:00Z', updated_at: '2024-01-01T00:00:00Z',
  dungeon_master: { id: 'user-1', username: 'dm', display_name: 'The DM', avatar_url: null, theme_key: null, dark_mode: null, created_at: '', updated_at: '' },
}

function createWrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client }, children)
  return { wrapper, client }
}

beforeEach(() => {
  vi.clearAllMocks()
})

// ─── useCampaigns ─────────────────────────────────────────────────────────────

describe('useCampaigns', () => {
  it('returns campaigns on success', async () => {
    vi.mocked(campaignsApi.getCampaigns).mockResolvedValue([mockCampaign])
    const { wrapper } = createWrapper()

    const { result } = renderHook(() => useCampaigns(), { wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toHaveLength(1)
    expect(result.current.data![0].name).toBe('The Lost Mines')
  })

  it('exposes error state when fetch fails', async () => {
    vi.mocked(campaignsApi.getCampaigns).mockRejectedValue(new Error('Network error'))
    const { wrapper } = createWrapper()

    const { result } = renderHook(() => useCampaigns(), { wrapper })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect((result.current.error as Error).message).toBe('Network error')
  })

  it('caches data under the correct query key', async () => {
    vi.mocked(campaignsApi.getCampaigns).mockResolvedValue([mockCampaign])
    const { wrapper, client } = createWrapper()

    renderHook(() => useCampaigns(), { wrapper })

    await waitFor(() => expect(client.getQueryState(campaignKeys.all)?.status).toBe('success'))
    expect(client.getQueryData(campaignKeys.all)).toHaveLength(1)
  })
})

// ─── useCreateCampaign ────────────────────────────────────────────────────────

describe('useCreateCampaign', () => {
  it('calls createCampaign with the supplied input', async () => {
    vi.mocked(campaignsApi.createCampaign).mockResolvedValue(mockCampaign as unknown as import('@runechronicle/types').Campaign)
    const { wrapper } = createWrapper()

    const { result } = renderHook(() => useCreateCampaign(), { wrapper })
    result.current.mutate({ name: 'Dragon Heist' })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(campaignsApi.createCampaign).toHaveBeenCalledWith({ name: 'Dragon Heist' })
  })

  it('exposes error when mutation fails', async () => {
    vi.mocked(campaignsApi.createCampaign).mockRejectedValue(new Error('Not authenticated'))
    const { wrapper } = createWrapper()

    const { result } = renderHook(() => useCreateCampaign(), { wrapper })
    result.current.mutate({ name: 'Bad Campaign' })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect((result.current.error as Error).message).toBe('Not authenticated')
  })
})

// ─── useDeleteCampaign ────────────────────────────────────────────────────────

describe('useDeleteCampaign', () => {
  it('calls deleteCampaign with the correct id', async () => {
    vi.mocked(campaignsApi.deleteCampaign).mockResolvedValue(undefined)
    const { wrapper } = createWrapper()

    const { result } = renderHook(() => useDeleteCampaign(), { wrapper })
    result.current.mutate('camp-1')

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(campaignsApi.deleteCampaign).toHaveBeenCalledWith('camp-1')
  })
})
