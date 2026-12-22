import { useMutation, useQueryClient } from '@tanstack/react-query'

import { postsQueryKeys } from '@/features/posts/queryKeys'
import { createComment } from '@/features/posts/services/postsService'
import type { CreateCommentInput } from '@/features/posts/types/post.types'
import { profileQueryKeys } from '@/features/profiles/queryKeys'

interface CreateCommentVariables {
  postId: string
  input: CreateCommentInput
}

export function useCreateComment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ postId, input }: CreateCommentVariables) =>
      createComment(postId, input),

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.comments(variables.postId),
        }),
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.detail(variables.postId),
        }),
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.allFeeds(),
        }),
        queryClient.invalidateQueries({
          queryKey: profileQueryKeys.allUserPosts(),
        }),
      ])
    },
  })
}
