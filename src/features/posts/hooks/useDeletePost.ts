import { useMutation, useQueryClient } from '@tanstack/react-query'

import { deletePost } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'

export function useDeletePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (postId: string) => deletePost(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: postsQueryKeys.all,
      })
    },
  })
}
