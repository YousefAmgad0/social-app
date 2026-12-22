import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useCreateComment } from '@/features/posts/hooks/useCreateComment'
import { createComment } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'
import { profileQueryKeys } from '@/features/profiles/queryKeys'

vi.mock('@/features/posts/services/postsService', () => ({
  createComment: vi.fn(),
}))

const mockedCreateComment = vi.mocked(createComment)

describe('useCreateComment', () => {
  let queryClient: QueryClient

  function createWrapper() {
    return function Wrapper({ children }: { children: ReactNode }) {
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

  it('creates a comment with the correct post ID and input', async () => {
    const input = {
      content: 'My first comment',
    }

    mockedCreateComment.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        comment: {} as never,
      },
    })

    const { result } = renderHook(() => useCreateComment(), {
      wrapper: createWrapper(),
    })

    await act(async () => {
      await result.current.mutateAsync({
        postId: 'post-1',
        input,
      })
    })

    expect(mockedCreateComment).toHaveBeenCalledWith('post-1', input)

    queryClient.clear()
  })

  it('invalidates comments, post detail, feeds, and user posts after success', async () => {
    mockedCreateComment.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        comment: {} as never,
      },
    })

    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries')

    const { result } = renderHook(() => useCreateComment(), {
      wrapper: createWrapper(),
    })

    await act(async () => {
      await result.current.mutateAsync({
        postId: 'post-1',
        input: {
          content: 'My first comment',
        },
      })
    })

    await waitFor(() => {
      expect(invalidateQueriesSpy).toHaveBeenCalledTimes(4)
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: postsQueryKeys.comments('post-1'),
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: postsQueryKeys.detail('post-1'),
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: postsQueryKeys.allFeeds(),
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: profileQueryKeys.allUserPosts(),
    })

    queryClient.clear()
  })
})
