import { Route, Routes } from 'react-router-dom'

import HomePage from '@/features/posts/pages/HomePage'
import ExplorePage from '@/features/posts/pages/ExplorePage'
import SavedPostsPage from '@/features/bookmarks/pages/SavedPostsPage'
import ProfilePage from '@/features/profiles/pages/ProfilePage'
import SettingsPage from '@/features/settings/pages/SettingsPage'

import LoginPage from '@/features/auth/pages/LoginPage'
import SignupPage from '@/features/auth/pages/SignupPage'

import NotFoundPage from '@/app/pages/NotFoundPage'
import AppLayout from '@/layouts/AppLayout'
import AuthLayout from '@/layouts/AuthLayout'

import ProtectedRoute from '@/features/auth/components/ProtectedRoute'
import GuestRoute from '@/features/auth/components/GuestRoute'
import ChangePasswordPage from '@/features/auth/pages/ChangePasswordPage'
import PostDetailsPage from '@/features/posts/pages/PostDetailsPage'
import UserProfilePage from '@/features/profiles/pages/UserProfilePage'
import NotificationsPage from '@/features/notifications/pages/NotificationsPage'

function AppRouter() {
  return (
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
  )
}

export default AppRouter
