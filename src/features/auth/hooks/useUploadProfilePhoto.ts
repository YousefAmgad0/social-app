import { useMutation, useQueryClient } from '@tanstack/react-query'

import { authQueryKeys } from '@/features/auth/queryKeys'
import { uploadProfilePhoto } from '@/features/auth/services/authService'
import type { ProfileUser } from '@/features/auth/types/auth.types'

export function useUploadProfilePhoto() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (photo: File) => uploadProfilePhoto(photo),

    onSuccess: (response) => {
      queryClient.setQueryData<ProfileUser>(
        authQueryKeys.session(),
        (currentUser) => {
          if (!currentUser) return currentUser

          return {
            ...currentUser,
            photo: response.data.photo,
          }
        },
      )
    },
  })
}
