import { useQuery } from '@tanstack/react-query'

import { profileQueryKeys } from '@/features/profiles/queryKeys'
import { getUserProfile } from '@/features/profiles/services/profilesService'

export function useUserProfile(userId: string) {
  return useQuery({
    queryKey: profileQueryKeys.userProfile(userId),
    queryFn: () => getUserProfile(userId),
    enabled: Boolean(userId),
  })
}