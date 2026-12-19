import { useMutation, useQueryClient } from '@tanstack/react-query'

import { profileQueryKeys } from '@/features/profiles/queryKeys'
import { postsQueryKeys } from '@/features/posts/queryKeys'
import { createPost } from '@/features/posts/services/postsService'
import type { CreatePostInput } from '@/features/posts/types/post.types'

export function useCreatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreatePostInput) => createPost(input),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: profileQueryKeys.allUserPosts(),
        }),
      ])
    },
  })
}
