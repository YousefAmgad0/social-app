import { useMutation, useQueryClient } from '@tanstack/react-query'

import { postsQueryKeys } from '@/features/posts/queryKeys'
import { updatePost } from '@/features/posts/services/postsService'
import type { UpdatePostInput } from '@/features/posts/types/post.types'
import { profileQueryKeys } from '@/features/profiles/queryKeys'

interface UpdatePostVariables {
  postId: string
  input: UpdatePostInput
}

export function useUpdatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ postId, input }: UpdatePostVariables) =>
      updatePost(postId, input),

    onSuccess: async (_data, { postId }) => {
      await Promise.all([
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
