import { Route, Routes } from 'react-router-dom'

import HomePage from '@/features/posts/pages/HomePage'
import LoginPage from '@/features/auth/pages/LoginPage'
import SignupPage from '@/features/auth/pages/SignupPage'
import NotFoundPage from '@/app/pages/NotFoundPage'
import MainLayout from '@/layouts/MainLayout'
import AuthLayout from '@/layouts/AuthLayout'
import ProtectedRoute from '@/features/auth/components/ProtectedRoute'
import GuestRoute from '@/features/auth/components/GuestRoute'

function AppRouter() {
  return (
    <Routes>
      {/* Protected Pages */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
        </Route>
      </Route>

      {/* Guest Pages */}
      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default AppRouter
