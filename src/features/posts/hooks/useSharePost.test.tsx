
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { sharePost } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'
import { useSharePost } from '@/features/posts/hooks/useSharePost'

vi.mock('@/features/posts/services/postsService', () => ({
  sharePost: vi.fn(),
}))

const mockedSharePost = vi.mocked(sharePost)

describe('useSharePost', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shares a post and invalidates feed and post detail queries', async () => {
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

    mockedSharePost.mockResolvedValue({
      success: true,
      message: 'Post shared successfully',
      data: {
        post: { _id: 'shared-post-1' },
      },
    } as never)

    const { result } = renderHook(() => useSharePost(), { wrapper })

    await act(async () => {
      await result.current.mutateAsync({
        postId: 'post-1',
        input: {
          body: 'Sharing this great post',
        },
      })
    })

    expect(mockedSharePost).toHaveBeenCalledWith('post-1', {
      body: 'Sharing this great post',
    })

    await waitFor(() => {
      expect(invalidateQueriesSpy).toHaveBeenCalledWith({
        queryKey: [...postsQueryKeys.all, 'feed'],
      })

      expect(invalidateQueriesSpy).toHaveBeenCalledWith({
        queryKey: postsQueryKeys.detail('post-1'),
      })
    })

    queryClient.clear()
  })
})