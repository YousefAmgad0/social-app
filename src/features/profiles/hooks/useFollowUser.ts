import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { postsQueryKeys } from '@/features/posts/queryKeys'
import { followUser } from '@/features/profiles/services/profilesService'
import { profileQueryKeys } from '@/features/profiles/queryKeys'
import type { FollowSuggestionsResponse } from '@/features/profiles/types/profile.types'
import { isNetworkError } from '@/shared/lib/networkError'

const SUGGESTIONS_LIMIT = 10

export function useFollowUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => followUser(userId),

    onSuccess: (response, userId) => {
      if (response.data.following) {
        queryClient.setQueryData<FollowSuggestionsResponse>(
          profileQueryKeys.suggestions(SUGGESTIONS_LIMIT),
          (currentData) => {
            if (!currentData) {
              return currentData
            }

            return {
              ...currentData,
              data: {
                ...currentData.data,
                suggestions: currentData.data.suggestions.filter(
                  (suggestion) => suggestion._id !== userId,
                ),
              },
            }
          },
        )
      }

      return Promise.all([
        queryClient.invalidateQueries({
          queryKey: profileQueryKeys.userProfile(userId),
        }),

        queryClient.invalidateQueries({
          queryKey: profileQueryKeys.myProfile(),
        }),

        queryClient.invalidateQueries({
          queryKey: postsQueryKeys.feed({ source: 'following' }),
        }),

        queryClient.invalidateQueries({
          queryKey: profileQueryKeys.suggestions(SUGGESTIONS_LIMIT),
        }),
      ])
    },

    onError: (error) => {
      if (isNetworkError(error)) {
        return
      }

      toast.error('Failed to update follow status')
    },
  })
}
