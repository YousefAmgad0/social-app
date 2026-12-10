
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { updatePost } from '@/features/posts/services/postsService'
import type { UpdatePostInput } from '@/features/posts/types/post.types'
import { postsQueryKeys } from '@/features/posts/queryKeys'

interface UpdatePostVariables {
  postId: string
  input: UpdatePostInput
}

export function useUpdatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ postId, input }: UpdatePostVariables) =>
      updatePost(postId, input),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: postsQueryKeys.all,
      })
    },
  })
}
