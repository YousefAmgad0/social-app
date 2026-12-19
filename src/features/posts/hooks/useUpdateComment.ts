import { useMutation, useQueryClient } from '@tanstack/react-query'

import { postsQueryKeys } from '@/features/posts/queryKeys'
import { updateComment } from '@/features/posts/services/postsService'
import type { UpdateCommentInput } from '@/features/posts/types/post.types'
import { profileQueryKeys } from '@/features/profiles/queryKeys'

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
