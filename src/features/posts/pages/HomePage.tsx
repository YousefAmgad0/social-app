import { Link } from 'react-router-dom'

import { useAppSelector } from '@/app/store/hooks'
import { useLogout } from '@/features/auth/hooks/useLogout'

function HomePage() {
  const authStatus = useAppSelector((state) => state.auth.status)
  const { logout } = useLogout()

  const isAuthenticated = authStatus === 'authenticated'

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        <h1 className="mb-3 text-3xl font-bold text-indigo-600">Social App</h1>

        <p className="mb-6 text-gray-600">
          Our social platform is coming to life!
        </p>

        {isAuthenticated ? (
          <button
            type="button"
            onClick={logout}
            className="rounded-lg bg-red-600 px-6 py-3 font-medium text-white transition-colors hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            Logout
          </button>
        ) : (
          <Link
            to="/login"
            className="inline-block rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white transition-colors hover:bg-indigo-700"
          >
            Get Started
          </Link>
        )}
      </div>
    </main>
  )
}

export default HomePage
