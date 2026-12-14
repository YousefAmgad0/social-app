import { useInfiniteQuery } from '@tanstack/react-query'

import { getPostLikes } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'

export function useGetPostLikes(postId: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: postsQueryKeys.likes(postId),

    queryFn: ({ pageParam }) => getPostLikes(postId, pageParam, 20),

    initialPageParam: 1,

    getNextPageParam: (lastPage) => {
      const { currentPage, numberOfPages } = lastPage.meta.pagination

      return currentPage < numberOfPages ? currentPage + 1 : undefined
    },

    enabled: Boolean(postId) && enabled,
  })
}
