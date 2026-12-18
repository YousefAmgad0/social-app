import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useGetCommentReplies } from '@/features/posts/hooks/useGetCommentReplies'
import { getCommentReplies } from '@/features/posts/services/postsService'

vi.mock('@/features/posts/services/postsService', () => ({
  getCommentReplies: vi.fn(),
}))

const mockedGetCommentReplies = vi.mocked(getCommentReplies)

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })
}

function createRepliesResponse(currentPage: number, numberOfPages: number) {
  return {
    success: true,
    message: 'success',
    data: {
      replies: [],
    },
    meta: {
      pagination: {
        currentPage,
        limit: 10,
        total: 20,
        numberOfPages,
      },
    },
  } as never
}

describe('useGetCommentReplies', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('does not fetch replies when disabled', () => {
    const queryClient = createQueryClient()

    renderHook(() => useGetCommentReplies('post-1', 'comment-1', false), {
      wrapper: createWrapper(queryClient),
    })

    expect(mockedGetCommentReplies).not.toHaveBeenCalled()

    queryClient.clear()
  })

  it('fetches the first page when enabled', async () => {
    const queryClient = createQueryClient()

    mockedGetCommentReplies.mockResolvedValue(createRepliesResponse(1, 2))

    const { result } = renderHook(
      () => useGetCommentReplies('post-1', 'comment-1', true),
      { wrapper: createWrapper(queryClient) },
    )

    await waitFor(() => {
      expect(mockedGetCommentReplies).toHaveBeenCalledWith(
        'post-1',
        'comment-1',
        1,
        10,
      )

      expect(result.current.isSuccess).toBe(true)
    })

    queryClient.clear()
  })

  it('fetches the next page when more pages are available', async () => {
    const queryClient = createQueryClient()

    mockedGetCommentReplies
      .mockResolvedValueOnce(createRepliesResponse(1, 2))
      .mockResolvedValueOnce(createRepliesResponse(2, 2))

    const { result } = renderHook(
      () => useGetCommentReplies('post-1', 'comment-1', true),
      { wrapper: createWrapper(queryClient) },
    )

    await waitFor(() => {
      expect(result.current.hasNextPage).toBe(true)
    })

    await act(async () => {
      await result.current.fetchNextPage()
    })

    await waitFor(() => {
      expect(mockedGetCommentReplies).toHaveBeenNthCalledWith(
        2,
        'post-1',
        'comment-1',
        2,
        10,
      )

      expect(result.current.hasNextPage).toBe(false)
    })

    queryClient.clear()
  })

  it('does not expose another page after the last page', async () => {
    const queryClient = createQueryClient()

    mockedGetCommentReplies.mockResolvedValue(createRepliesResponse(1, 1))

    const { result } = renderHook(
      () => useGetCommentReplies('post-1', 'comment-1', true),
      { wrapper: createWrapper(queryClient) },
    )

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.hasNextPage).toBe(false)
    expect(mockedGetCommentReplies).toHaveBeenCalledTimes(1)

    queryClient.clear()
  })
})
