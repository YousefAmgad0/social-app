import { useMutation, useQueryClient } from '@tanstack/react-query'

import { signup, getMyProfile } from '@/features/auth/services/authService'
import { setToken, removeToken } from '@/features/auth/services/tokenStorage'
import { setStatus } from '@/features/auth/store/authSlice'
import { authQueryKeys } from '@/features/auth/queryKeys'
import type { SignupCredentials } from '@/features/auth/types/auth.types'
import { useAppDispatch } from '@/app/store/hooks'

export function useSignup() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (credentials: SignupCredentials) => {
      const authResponse = await signup(credentials)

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
