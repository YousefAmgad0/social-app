import { Navigate, Outlet } from 'react-router-dom'

import { useAppSelector } from '@/app/store/hooks'
import AuthLoading from '@/app/components/AuthLoading'

function GuestRoute() {
  const status = useAppSelector((state) => state.auth.status)

  if (status === 'idle') {
    return <AuthLoading />
  }

  if (status === 'authenticated') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default GuestRoute
