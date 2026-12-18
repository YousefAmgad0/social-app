import { useMutation, useQueryClient } from '@tanstack/react-query'

import { createReply } from '@/features/posts/services/postsService'
import type { CreateReplyInput } from '@/features/posts/types/post.types'
import { postsQueryKeys } from '@/features/posts/queryKeys'

interface CreateReplyVariables {
  postId: string
  commentId: string
  input: CreateReplyInput
}

export function useCreateReply() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ postId, commentId, input }: CreateReplyVariables) =>
      createReply(postId, commentId, input),

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.replies(
            variables.postId,
            variables.commentId,
          ),
        }),

        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.comments(variables.postId),
        }),

        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.allFeeds(),
        }),

        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.detail(variables.postId),
        }),
      ])
    },
  })
}
