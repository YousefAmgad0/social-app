import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getFollowSuggestions } from '@/features/profiles/services/profilesService'
import useFollowSuggestions from '@/features/profiles/hooks/useFollowSuggestions'
import { profileQueryKeys } from '@/features/profiles/queryKeys'

vi.mock('@/features/profiles/services/profilesService', () => ({
  getFollowSuggestions: vi.fn(),
}))

const mockedGetFollowSuggestions = vi.mocked(getFollowSuggestions)

describe('useFollowSuggestions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches the first 10 follow suggestions', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    })

    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )

    const suggestionsResponse = {
      success: true,
      message: 'success',
      data: {
        suggestions: [
          {
            _id: 'user-1',
            name: 'Ahmed',
            username: 'ahmed',
            photo: 'https://example.com/ahmed.jpg',
            mutualFollowersCount: 2,
            followersCount: 15,
          },
        ],
      },
      meta: {
        pagination: {
          currentPage: 1,
          limit: 10,
          total: 1,
          numberOfPages: 1,
          nextPage: null,
        },
      },
    }

    mockedGetFollowSuggestions.mockResolvedValue(suggestionsResponse)

    const { result } = renderHook(() => useFollowSuggestions(), { wrapper })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(mockedGetFollowSuggestions).toHaveBeenCalledWith(10)
    expect(result.current.data).toEqual(suggestionsResponse)

    expect(result.current.data?.data.suggestions).toHaveLength(1)

    expect(queryClient.getQueryData(profileQueryKeys.suggestions(10))).toEqual(
      suggestionsResponse,
    )

    queryClient.clear()
  })

  it('exposes the error when fetching suggestions fails', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    })

    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )

    mockedGetFollowSuggestions.mockRejectedValue(new Error('Request failed'))

    const { result } = renderHook(() => useFollowSuggestions(), { wrapper })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error).toEqual(new Error('Request failed'))

    queryClient.clear()
  })
})
