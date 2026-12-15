
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { bookmarkPost } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'
import { useBookmarkPost } from '@/features/posts/hooks/useBookmarkPost'

vi.mock('@/features/posts/services/postsService', () => ({
  bookmarkPost: vi.fn(),
}))

const mockedBookmarkPost = vi.mocked(bookmarkPost)

describe('useBookmarkPost', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('bookmarks a post and invalidates related queries', async () => {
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

    mockedBookmarkPost.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        bookmarked: true,
        bookmarksCount: 1,
      },
    })

    const { result } = renderHook(() => useBookmarkPost(), { wrapper })

    await act(async () => {
      await result.current.mutateAsync('post-1')
    })

    expect(mockedBookmarkPost).toHaveBeenCalledWith('post-1')

    await waitFor(() => {
      expect(invalidateQueriesSpy).toHaveBeenCalledWith({
        queryKey: [...postsQueryKeys.all, 'feed'],
      })

      expect(invalidateQueriesSpy).toHaveBeenCalledWith({
        queryKey: postsQueryKeys.detail('post-1'),
      })

      expect(invalidateQueriesSpy).toHaveBeenCalledWith({
        queryKey: postsQueryKeys.bookmarks(),
      })
    })

    queryClient.clear()
  })
})
