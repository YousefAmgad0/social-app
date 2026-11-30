/**
 وظيفة الملف: يسترجع بيانات المستخدم لو فيه Token
 ، وبعدها يحدّث حالة Authentication في Redux.
 
 */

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
    isPending,
    isError,
    error,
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
      return
    }

    if (isError) {
      dispatch(setStatus('unauthenticated'))
    }
  }, [token, user, isError, dispatch])

  return {
    user,
    isAuthenticated: Boolean(user),
    isRestoring: Boolean(token) && isPending,
    restoreError: isError ? error : null,
  }
}
