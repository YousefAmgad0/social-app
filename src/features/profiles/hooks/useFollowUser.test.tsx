
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { followUser } from '@/features/profiles/services/profilesService'
import { useFollowUser } from '@/features/profiles/hooks/useFollowUser'
import { profileQueryKeys } from '@/features/profiles/queryKeys'
import { postsQueryKeys } from '@/features/posts/queryKeys'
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

describe('useFollowUser', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('follows or unfollows a user and invalidates related queries', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
        mutations: {
          retry: false,
        },
      },
    })

    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries')

    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    )

    mockedFollowUser.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        following: true,
        followersCount: 3,
      },
    })

    const { result } = renderHook(() => useFollowUser(), { wrapper })

    await act(async () => {
      await result.current.mutateAsync('user-1')
    })

    expect(mockedFollowUser).toHaveBeenCalledWith('user-1')

    await waitFor(() => {
      expect(invalidateQueriesSpy).toHaveBeenCalledWith({
        queryKey: profileQueryKeys.userProfile('user-1'),
      })

      expect(invalidateQueriesSpy).toHaveBeenCalledWith({
        queryKey: profileQueryKeys.myProfile(),
      })

      expect(invalidateQueriesSpy).toHaveBeenCalledWith({
        queryKey: postsQueryKeys.feed({ source: 'following' }),
      })
    })

    expect(mockedToastError).not.toHaveBeenCalled()

    queryClient.clear()
  })

  it('shows an error toast when the request fails', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
        mutations: {
          retry: false,
        },
      },
    })

    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    )

    mockedFollowUser.mockRejectedValue(new Error('Request failed'))

    const { result } = renderHook(() => useFollowUser(), { wrapper })

    await act(async () => {
      await expect(
        result.current.mutateAsync('user-1'),
      ).rejects.toThrow('Request failed')
    })

    await waitFor(() => {
      expect(mockedToastError).toHaveBeenCalledWith(
        'Failed to update follow status',
      )
    })

    queryClient.clear()
  })
})
