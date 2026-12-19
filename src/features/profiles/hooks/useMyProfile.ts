import { useQuery } from '@tanstack/react-query'

import { getMyProfile } from '@/features/auth/services/authService'
import { profileQueryKeys } from '@/features/profiles/queryKeys'

export function useMyProfile() {
  return useQuery({
    queryKey: profileQueryKeys.myProfile(),
    queryFn: getMyProfile,
  })
}