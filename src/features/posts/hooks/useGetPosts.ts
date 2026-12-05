import { useInfiniteQuery } from '@tanstack/react-query'

import { getPosts } from '@/features/posts/services/postsService'
import type { GetPostsParams } from '@/features/posts/types/post.types'
import { postsQueryKeys } from '@/features/posts/queryKeys'

export function useGetPosts(params: Omit<GetPostsParams, 'page'> = {}) {
  return useInfiniteQuery({
    queryKey: postsQueryKeys.feed(params),

    queryFn: ({ pageParam }) =>
      getPosts({
        ...params,
        page: pageParam,
        limit: params.limit ?? 10,
      }),

    initialPageParam: 1,

    getNextPageParam: (lastPage) => {
      const { currentPage, numberOfPages, nextPage } = lastPage.meta.pagination

      if (nextPage !== undefined) {
        return nextPage ?? undefined
      }

      return currentPage < numberOfPages ? currentPage + 1 : undefined
    },
  })
}
