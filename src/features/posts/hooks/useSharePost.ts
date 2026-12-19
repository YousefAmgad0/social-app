import { useMutation, useQueryClient } from '@tanstack/react-query'

import { postsQueryKeys } from '@/features/posts/queryKeys'
import { sharePost } from '@/features/posts/services/postsService'
import type { SharePostInput } from '@/features/posts/types/post.types'
import { profileQueryKeys } from '@/features/profiles/queryKeys'

interface SharePostVariables {
  postId: string
  input: SharePostInput
}

export function useSharePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ postId, input }: SharePostVariables) =>
      sharePost(postId, input),

    onSuccess: async (_, { postId }) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.allFeeds(),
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
