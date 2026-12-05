import { useQuery } from '@tanstack/react-query'

import { getPosts } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'

export function useGetPosts() {
  return useQuery({
    queryKey: postsQueryKeys.feed(),
    queryFn: getPosts,
  })
}
