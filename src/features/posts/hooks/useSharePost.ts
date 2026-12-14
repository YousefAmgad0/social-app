
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { sharePost } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'
import type { SharePostInput } from '@/features/posts/types/post.types'

interface SharePostVariables {
  postId: string
  input: SharePostInput
}

export function useSharePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ postId, input }: SharePostVariables) =>
      sharePost(postId, input),

    onSuccess: (_, { postId }) => {
      queryClient.invalidateQueries({
        queryKey: [...postsQueryKeys.all, 'feed'],
      })

      queryClient.invalidateQueries({
        queryKey: postsQueryKeys.detail(postId),
      })
    },
  })
}
