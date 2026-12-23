import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'

import { getMyProfile } from '@/features/auth/services/authService'
import { getToken } from '@/features/auth/services/tokenStorage'
import { authQueryKeys } from '@/features/auth/queryKeys'
import { setStatus } from '@/features/auth/store/authSlice'
import { useAppDispatch } from '@/app/store/hooks'

export function useRestoreSession() {
  const dispatch = useAppDispatch()
  const token = getToken()

  const {
    data: user,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: authQueryKeys.session(),
    queryFn: async () => {
      const response = await getMyProfile()
      return response.data.user
    },
    enabled: Boolean(token),
    retry: false,
  })

  useEffect(() => {
    if (!token) {
      dispatch(setStatus('unauthenticated'))
      return
    }

    if (user) {
      dispatch(setStatus('authenticated'))
    }
  }, [token, user, dispatch])

  return {
    user,
    isAuthenticated: Boolean(user),
    isRestoring: Boolean(token) && isFetching && !user,
    restoreError: token && isError ? error : null,
    retryRestore: refetch,
  }
}
