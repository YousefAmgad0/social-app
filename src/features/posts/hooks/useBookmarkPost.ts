import { useMutation, useQueryClient } from '@tanstack/react-query'

import { postsQueryKeys } from '@/features/posts/queryKeys'
import { bookmarkPost } from '@/features/posts/services/postsService'
import { profileQueryKeys } from '@/features/profiles/queryKeys'

export function useBookmarkPost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (postId: string) => bookmarkPost(postId),

    onSuccess: async (_response, postId) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.allFeeds(),
        }),

        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.detail(postId),
        }),

        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.bookmarks(),
        }),

        queryClient.invalidateQueries({
          queryKey: profileQueryKeys.allUserPosts(),
        }),
      ])
    },
  })
}
