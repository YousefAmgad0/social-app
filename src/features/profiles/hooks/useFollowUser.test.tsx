import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { followUser } from '@/features/profiles/services/profilesService'
import { useFollowUser } from '@/features/profiles/hooks/useFollowUser'
import { profileQueryKeys } from '@/features/profiles/queryKeys'
import { postsQueryKeys } from '@/features/posts/queryKeys'
import type { FollowSuggestionsResponse } from '@/features/profiles/types/profile.types'
import { toast } from 'sonner'

vi.mock('@/features/profiles/services/profilesService', () => ({
  followUser: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
  },
}))

const mockedFollowUser = vi.mocked(followUser)
const mockedToastError = vi.mocked(toast.error)

const createSuggestionsResponse = (): FollowSuggestionsResponse => ({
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
      {
        _id: 'user-2',
        name: 'Mohamed',
        username: 'mohamed',
        photo: 'https://example.com/mohamed.jpg',
        mutualFollowersCount: 1,
        followersCount: 20,
      },
    ],
  },
  meta: {
    pagination: {
      currentPage: 1,
      limit: 10,
      total: 2,
      numberOfPages: 1,
      nextPage: null,
    },
  },
})

function createWrapper(queryClient: QueryClient) {
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  })
}

describe('useFollowUser', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('follows a user and invalidates related queries', async () => {
    const queryClient = createQueryClient()
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries')

    mockedFollowUser.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        following: true,
        followersCount: 3,
      },
    })

    const { result } = renderHook(() => useFollowUser(), {
      wrapper: createWrapper(queryClient),
    })

    await act(async () => {
      await result.current.mutateAsync('user-1')
    })

    expect(mockedFollowUser).toHaveBeenCalledWith('user-1')

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: profileQueryKeys.userProfile('user-1'),
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: profileQueryKeys.myProfile(),
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: postsQueryKeys.feed({ source: 'following' }),
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: profileQueryKeys.suggestions(10),
    })

    expect(mockedToastError).not.toHaveBeenCalled()

    queryClient.clear()
  })

  it('removes the followed user from suggestions cache', async () => {
    const queryClient = createQueryClient()
    const suggestions = createSuggestionsResponse()

    queryClient.setQueryData(profileQueryKeys.suggestions(10), suggestions)

    mockedFollowUser.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        following: true,
        followersCount: 3,
      },
    })

    const { result } = renderHook(() => useFollowUser(), {
      wrapper: createWrapper(queryClient),
    })

    await act(async () => {
      await result.current.mutateAsync('user-1')
    })

    const updatedSuggestions =
      queryClient.getQueryData<FollowSuggestionsResponse>(
        profileQueryKeys.suggestions(10),
      )

    expect(updatedSuggestions?.data.suggestions).toHaveLength(1)
    expect(updatedSuggestions?.data.suggestions[0]._id).toBe('user-2')

    queryClient.clear()
  })

  it('does not remove a user from suggestions after unfollowing', async () => {
    const queryClient = createQueryClient()
    const suggestions = createSuggestionsResponse()

    queryClient.setQueryData(profileQueryKeys.suggestions(10), suggestions)

    mockedFollowUser.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        following: false,
        followersCount: 2,
      },
    })

    const { result } = renderHook(() => useFollowUser(), {
      wrapper: createWrapper(queryClient),
    })

    await act(async () => {
      await result.current.mutateAsync('user-1')
    })

    const updatedSuggestions =
      queryClient.getQueryData<FollowSuggestionsResponse>(
        profileQueryKeys.suggestions(10),
      )

    expect(updatedSuggestions?.data.suggestions).toHaveLength(2)

    queryClient.clear()
  })

  it('shows an error toast when the request fails', async () => {
    const queryClient = createQueryClient()

    mockedFollowUser.mockRejectedValue(new Error('Request failed'))

    const { result } = renderHook(() => useFollowUser(), {
      wrapper: createWrapper(queryClient),
    })

    await act(async () => {
      await expect(result.current.mutateAsync('user-1')).rejects.toThrow(
        'Request failed',
      )
    })

    await waitFor(() => {
      expect(mockedToastError).toHaveBeenCalledWith(
        'Failed to update follow status',
      )
    })

    queryClient.clear()
  })
})
