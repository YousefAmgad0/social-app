
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { likePost } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'
import type { Post } from '@/features/posts/types/post.types'

export function useLikePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (postId: string) => likePost(postId),

    onSuccess: (response, postId) => {
      queryClient.setQueryData<Post>(
        postsQueryKeys.detail(postId),
        (oldPost) => {
          if (!oldPost) {
            return oldPost
          }

          return {
            ...oldPost,
            ...response.data.post,
          }
        },
      )

      return Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...postsQueryKeys.all, 'feed'],
        }),
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.likes(postId),
        }),
      ])
    },
  })
}
