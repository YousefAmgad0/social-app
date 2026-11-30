import { useMutation, useQueryClient } from '@tanstack/react-query'

import { login, getMyProfile } from '@/features/auth/services/authService'
import { setToken, removeToken } from '@/features/auth/services/tokenStorage'
import { setStatus } from '@/features/auth/store/authSlice'
import { authQueryKeys } from '@/features/auth/queryKeys'
import type { LoginCredentials } from '@/features/auth/types/auth.types'
import { useAppDispatch } from '@/app/store/hooks'

export function useLogin() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const authResponse = await login(credentials)

      setToken(authResponse.data.token)

      const profileResponse = await getMyProfile()

      return profileResponse.data.user
    },

    onSuccess: (user) => {
      queryClient.setQueryData(authQueryKeys.session(), user)
      dispatch(setStatus('authenticated'))
    },

    onError: () => {
      removeToken()
      dispatch(setStatus('unauthenticated'))
    },
  })
}
