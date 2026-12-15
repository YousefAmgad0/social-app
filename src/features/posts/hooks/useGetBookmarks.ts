import { useInfiniteQuery } from '@tanstack/react-query'

import { getBookmarks } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'

export function useGetBookmarks(enabled: boolean) {
  return useInfiniteQuery({
    queryKey: postsQueryKeys.bookmarks(),

    queryFn: ({ pageParam }) => getBookmarks(pageParam, 20),

    initialPageParam: 1,

    getNextPageParam: (lastPage) => {
      const { currentPage, numberOfPages } = lastPage.meta.pagination

      return currentPage < numberOfPages ? currentPage + 1 : undefined
    },

    enabled,
  })
}
