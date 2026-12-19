import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { postsQueryKeys } from '@/features/posts/queryKeys'
import { followUser } from '@/features/profiles/services/profilesService'
import { profileQueryKeys } from '@/features/profiles/queryKeys'

export function useFollowUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => followUser(userId),

    onSuccess: (_response, userId) =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: profileQueryKeys.userProfile(userId),
        }),

        queryClient.invalidateQueries({
          queryKey: profileQueryKeys.myProfile(),
        }),

        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.feed({ source: 'following' }),
        }),
      ]),

    onError: () => {
      toast.error('Failed to update follow status')
    },
  })
}
