import { useQuery } from '@tanstack/react-query'
import { getPost } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'

export function useGetPost(postId: string) {
  return useQuery({
    queryKey: postsQueryKeys.detail(postId),
    queryFn: async () => {
      const response = await getPost(postId)
      return response.data.post
    },
    enabled: Boolean(postId),
  })
}
