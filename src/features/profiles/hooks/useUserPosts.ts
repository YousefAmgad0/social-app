import { useQuery } from '@tanstack/react-query'

import { profileQueryKeys } from '@/features/profiles/queryKeys'
import { getUserPosts } from '@/features/profiles/services/profilesService'

export function useUserPosts(userId: string) {
  return useQuery({
    queryKey: profileQueryKeys.userPosts(userId),
    queryFn: () => getUserPosts(userId),
    enabled: Boolean(userId),
  })
}