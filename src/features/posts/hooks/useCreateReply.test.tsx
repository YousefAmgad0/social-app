import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useCreateReply } from '@/features/posts/hooks/useCreateReply'
import { createReply } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'
import { profileQueryKeys } from '@/features/profiles/queryKeys'

vi.mock('@/features/posts/services/postsService', () => ({
  createReply: vi.fn(),
}))

const mockedCreateReply = vi.mocked(createReply)

describe('useCreateReply', () => {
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

  it('creates a reply with the correct post ID, comment ID, and input', async () => {
    const input = {
      content: 'My first reply',
    }

    mockedCreateReply.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        reply: {} as never,
      },
    })

    const { result } = renderHook(() => useCreateReply(), {
      wrapper: createWrapper(),
    })

    await act(async () => {
      await result.current.mutateAsync({
        postId: 'post-1',
        commentId: 'comment-1',
        input,
      })
    })

    expect(mockedCreateReply).toHaveBeenCalledWith('post-1', 'comment-1', input)

    queryClient.clear()
  })

  it('invalidates replies, comments, feeds, post detail, and user posts after success', async () => {
    mockedCreateReply.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        reply: {} as never,
      },
    })

    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries')

    const { result } = renderHook(() => useCreateReply(), {
      wrapper: createWrapper(),
    })

    await act(async () => {
      await result.current.mutateAsync({
        postId: 'post-1',
        commentId: 'comment-1',
        input: {
          content: 'My first reply',
        },
      })
    })

    await waitFor(() => {
      expect(invalidateQueriesSpy).toHaveBeenCalledTimes(5)
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: postsQueryKeys.replies('post-1', 'comment-1'),
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: postsQueryKeys.comments('post-1'),
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: postsQueryKeys.allFeeds(),
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: postsQueryKeys.detail('post-1'),
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: profileQueryKeys.allUserPosts(),
    })

    queryClient.clear()
  })
})
