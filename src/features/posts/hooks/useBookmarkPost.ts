
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { bookmarkPost } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'

export function useBookmarkPost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (postId: string) => bookmarkPost(postId),

    onSuccess: (_response, postId) => {
      queryClient.invalidateQueries({
        queryKey: [...postsQueryKeys.all, 'feed'],
      })

      queryClient.invalidateQueries({
        queryKey: postsQueryKeys.detail(postId),
      })

      queryClient.invalidateQueries({
        queryKey: postsQueryKeys.bookmarks(),
      })
    },
  })
}