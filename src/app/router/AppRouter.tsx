import { Route, Routes, Link } from 'react-router-dom'
import HomePage from '@/features/posts/pages/HomePage'
import LoginPage from '@/features/auth/pages/LoginPage'
import MainLayout from '@/layouts/MainLayout'
import AuthLayout from '@/layouts/AuthLayout'

function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-100 p-6">
      <h1 className="text-4xl font-bold text-indigo-600">404</h1>

      <p className="text-gray-600">Page not found.</p>

      <Link
        to="/"
        className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white transition-colors hover:bg-indigo-700"
      >
        Back to Home
      </Link>
    </main>
  )
}

function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default AppRouter
