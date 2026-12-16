import { useMutation, useQueryClient } from '@tanstack/react-query'

import { updateComment } from '@/features/posts/services/postsService'
import type { UpdateCommentInput } from '@/features/posts/types/post.types'
import { postsQueryKeys } from '@/features/posts/queryKeys'

interface UpdateCommentVariables {
  postId: string
  commentId: string
  input: UpdateCommentInput
}

export function useUpdateComment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ postId, commentId, input }: UpdateCommentVariables) =>
      updateComment(postId, commentId, input),

    onSuccess: async (_data, { postId }) => {
      await queryClient.invalidateQueries({
        queryKey: postsQueryKeys.comments(postId),
      })
    },
  })
}
