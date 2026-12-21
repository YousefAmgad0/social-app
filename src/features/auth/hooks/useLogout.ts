import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

import { removeToken } from '@/features/auth/services/tokenStorage'
import { setStatus } from '@/features/auth/store/authSlice'
import { authQueryKeys } from '@/features/auth/queryKeys'
import { notificationsQueryKeys } from '@/features/notifications/queryKeys'
import { useAppDispatch } from '@/app/store/hooks'

export function useLogout() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  function logout() {
    removeToken()

    queryClient.removeQueries({
      queryKey: authQueryKeys.session(),
    })

    queryClient.removeQueries({
      queryKey: notificationsQueryKeys.all,
    })

    dispatch(setStatus('unauthenticated'))

    navigate('/login', { replace: true })
  }

  return { logout }
}
