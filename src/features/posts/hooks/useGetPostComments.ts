import { useInfiniteQuery } from '@tanstack/react-query'

import { getPostComments } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'

export function useGetPostComments(postId: string) {
  return useInfiniteQuery({
    queryKey: postsQueryKeys.comments(postId),

    queryFn: ({ pageParam }) => getPostComments(postId, pageParam, 10),

    initialPageParam: 1,

    getNextPageParam: (lastPage) => {
      const { currentPage, numberOfPages } = lastPage.meta.pagination

      return currentPage < numberOfPages ? currentPage + 1 : undefined
    },

    enabled: Boolean(postId),
  })
}
