import { useMutation, useQueryClient } from '@tanstack/react-query'

import { postsQueryKeys } from '@/features/posts/queryKeys'
import { likePost } from '@/features/posts/services/postsService'
import { profileQueryKeys } from '@/features/profiles/queryKeys'
import type { Post } from '@/features/posts/types/post.types'

export function useLikePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (postId: string) => likePost(postId),

    onSuccess: async (response, postId) => {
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

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.allFeeds(),
        }),
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.likes(postId),
        }),
        queryClient.invalidateQueries({
          queryKey: profileQueryKeys.allUserPosts(),
        }),
      ])
    },
  })
}
