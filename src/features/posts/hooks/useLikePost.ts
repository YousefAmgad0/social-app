import { useMutation, useQueryClient } from '@tanstack/react-query'

import { likePost } from '@/features/posts/services/postsService'
import { postsQueryKeys } from '@/features/posts/queryKeys'
import type { GetPostResponse } from '@/features/posts/types/post.types'

export function useLikePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (postId: string) => likePost(postId),

    onSuccess: (response, postId) => {
      queryClient.setQueryData<GetPostResponse>(
        postsQueryKeys.detail(postId),
        (oldData) => {
          if (!oldData) {
            return oldData
          }

          return {
            ...oldData,
            data: {
              ...oldData.data,
              post: {
                ...oldData.data.post,
                ...response.data.post,
              },
            },
          }
        },
      )

      queryClient.invalidateQueries({
        queryKey: [...postsQueryKeys.all, 'feed'],
      })
    },
  })
}
