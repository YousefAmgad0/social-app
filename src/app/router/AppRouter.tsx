import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'

import AppLayout from '@/layouts/AppLayout'
import AuthLayout from '@/layouts/AuthLayout'

import ProtectedRoute from '@/features/auth/components/ProtectedRoute'
import GuestRoute from '@/features/auth/components/GuestRoute'

const HomePage = lazy(() => import('@/features/posts/pages/HomePage'))
const ExplorePage = lazy(() => import('@/features/posts/pages/ExplorePage'))
const SavedPostsPage = lazy(
  () => import('@/features/bookmarks/pages/SavedPostsPage'),
)
const ProfilePage = lazy(() => import('@/features/profiles/pages/ProfilePage'))
const SettingsPage = lazy(
  () => import('@/features/settings/pages/SettingsPage'),
)

const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'))
const SignupPage = lazy(() => import('@/features/auth/pages/SignupPage'))
const ChangePasswordPage = lazy(
  () => import('@/features/auth/pages/ChangePasswordPage'),
)

const NotFoundPage = lazy(() => import('@/app/pages/NotFoundPage'))
const PostDetailsPage = lazy(
  () => import('@/features/posts/pages/PostDetailsPage'),
)
const UserProfilePage = lazy(
  () => import('@/features/profiles/pages/UserProfilePage'),
)
const NotificationsPage = lazy(
  () => import('@/features/notifications/pages/NotificationsPage'),
)

function AppRouter() {
  return (
    <Suspense
      fallback={
        <div
          className="flex min-h-[40vh] items-center justify-center p-6"
          role="status"
          aria-live="polite"
        >
          Loading page...
        </div>
      }
    >
      <Routes>
        {/* Protected Pages */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/saved" element={<SavedPostsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/users/:userId" element={<UserProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route
              path="/settings/change-password"
              element={<ChangePasswordPage />}
            />
            <Route path="/posts/:postId" element={<PostDetailsPage />} />
          </Route>
        </Route>

        {/* Guest Pages */}
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
          </Route>
        </Route>

        {/* Not Found */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}

export default AppRouter
