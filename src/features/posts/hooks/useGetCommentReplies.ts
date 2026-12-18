import { useInfiniteQuery } from '@tanstack/react-query'

import { getCommentReplies } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'

export function useGetCommentReplies(
  postId: string,
  commentId: string,
  enabled: boolean,
) {
  return useInfiniteQuery({
    queryKey: postsQueryKeys.replies(postId, commentId),

    queryFn: ({ pageParam }) =>
      getCommentReplies(postId, commentId, pageParam, 10),

    initialPageParam: 1,

    getNextPageParam: (lastPage) => {
      const { currentPage, numberOfPages } = lastPage.meta.pagination

      return currentPage < numberOfPages ? currentPage + 1 : undefined
    },

    enabled: Boolean(postId && commentId && enabled),
  })
}
