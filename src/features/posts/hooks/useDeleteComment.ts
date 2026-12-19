import { useMutation, useQueryClient } from '@tanstack/react-query'

import { postsQueryKeys } from '@/features/posts/queryKeys'
import { deleteComment } from '@/features/posts/services/postsService'
import { profileQueryKeys } from '@/features/profiles/queryKeys'

interface DeleteCommentVariables {
  postId: string
  commentId: string
}

export function useDeleteComment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ postId, commentId }: DeleteCommentVariables) =>
      deleteComment(postId, commentId),

    onSuccess: async (_data, { postId }) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.comments(postId),
        }),
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.feed(),
        }),
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.detail(postId),
        }),
        queryClient.invalidateQueries({
          queryKey: profileQueryKeys.allUserPosts(),
        }),
      ])
    },
  })
}
