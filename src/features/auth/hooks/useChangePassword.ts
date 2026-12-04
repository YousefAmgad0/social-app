
import { useMutation } from '@tanstack/react-query'

import { changePassword } from '@/features/auth/services/authService'
import { setToken } from '@/features/auth/services/tokenStorage'
import type { ChangePasswordCredentials } from '@/features/auth/types/auth.types'

export function useChangePassword() {
  return useMutation({
    mutationFn: (credentials: ChangePasswordCredentials) =>
      changePassword(credentials),

    onSuccess: (response) => {
      setToken(response.data.token)
    },
  })
}
