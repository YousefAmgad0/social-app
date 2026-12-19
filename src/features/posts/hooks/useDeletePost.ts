import { useMutation, useQueryClient } from '@tanstack/react-query'

import { postsQueryKeys } from '@/features/posts/queryKeys'
import { deletePost } from '@/features/posts/services/postsService'
import { profileQueryKeys } from '@/features/profiles/queryKeys'

export function useDeletePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (postId: string) => deletePost(postId),

    onSuccess: async (_data, postId) => {
      queryClient.removeQueries({
        queryKey: postsQueryKeys.detail(postId),
        exact: true,
      })

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.feed(),
        }),
        queryClient.invalidateQueries({
          queryKey: profileQueryKeys.allUserPosts(),
        }),
      ])
    },
  })
}
