
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPost } from '@/features/posts/services/postsService'
import type { CreatePostInput } from '@/features/posts/types/post.types'
import { postsQueryKeys } from '@/features/posts/queryKeys'

export function useCreatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreatePostInput) => createPost(input),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: postsQueryKeys.all,
      })
    },
  })
}
