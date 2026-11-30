
import { Navigate, Outlet } from 'react-router-dom'

import { useAppSelector } from '@/app/store/hooks'
import AuthLoading from '@/app/components/AuthLoading'

function ProtectedRoute() {
  const status = useAppSelector((state) => state.auth.status)

  if (status === 'idle') {
    return <AuthLoading />
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
