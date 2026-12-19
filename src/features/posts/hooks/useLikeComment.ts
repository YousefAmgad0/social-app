import { useMutation, useQueryClient } from '@tanstack/react-query'

import { likeComment } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'
import { profileQueryKeys } from '@/features/profiles/queryKeys'

interface LikeCommentVariables {
  postId: string
  commentId: string
}

export function useLikeComment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ postId, commentId }: LikeCommentVariables) =>
      likeComment(postId, commentId),

    onSuccess: async (_data, { postId }) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.comments(postId),
        }),
        queryClient.invalidateQueries({
          queryKey: profileQueryKeys.allUserPosts(),
        }),
      ])
    },
  })
}
