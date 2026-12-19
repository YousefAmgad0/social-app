import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useLikeComment } from '@/features/posts/hooks/useLikeComment'
import { likeComment } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'
import { profileQueryKeys } from '@/features/profiles/queryKeys'

vi.mock('@/features/posts/services/postsService', () => ({
  likeComment: vi.fn(),
}))

const mockedLikeComment = vi.mocked(likeComment)

describe('useLikeComment', () => {
  let queryClient: QueryClient

  function createWrapper() {
    return function Wrapper({ children }: { children: React.ReactNode }) {
      return (
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      )
    }
  }

  beforeEach(() => {
    vi.clearAllMocks()

    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
        mutations: {
          retry: false,
        },
      },
    })
  })

  it('calls likeComment with the correct post and comment IDs', async () => {
    mockedLikeComment.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        liked: true,
        likesCount: 1,
        comment: {} as never,
      },
    })

    const { result } = renderHook(() => useLikeComment(), {
      wrapper: createWrapper(),
    })

    await act(async () => {
      await result.current.mutateAsync({
        postId: 'post-1',
        commentId: 'comment-1',
      })
    })

    expect(mockedLikeComment).toHaveBeenCalledWith('post-1', 'comment-1')
  })

  it('invalidates comments and user posts after success', async () => {
    mockedLikeComment.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        liked: true,
        likesCount: 1,
        comment: {} as never,
      },
    })

    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries')

    const { result } = renderHook(() => useLikeComment(), {
      wrapper: createWrapper(),
    })

    await act(async () => {
      await result.current.mutateAsync({
        postId: 'post-1',
        commentId: 'comment-1',
      })
    })

    await waitFor(() => {
      expect(invalidateQueriesSpy).toHaveBeenCalledTimes(2)
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: postsQueryKeys.comments('post-1'),
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: profileQueryKeys.allUserPosts(),
    })

    expect(invalidateQueriesSpy).not.toHaveBeenCalledWith({
      queryKey: postsQueryKeys.feed(),
    })

    expect(invalidateQueriesSpy).not.toHaveBeenCalledWith({
      queryKey: postsQueryKeys.detail('post-1'),
    })
  })
})
