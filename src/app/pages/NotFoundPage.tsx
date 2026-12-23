import useDocumentTitle from '@/shared/hooks/useDocumentTitle'
import { Link } from 'react-router-dom'

function NotFoundPage() {
  useDocumentTitle('Page Not Found')

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-100 p-6">
      <h1 className="text-4xl font-bold text-indigo-600">404</h1>

      <p className="text-gray-600">Page not found.</p>

      <Link
        to="/"
        className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        Back to Home
      </Link>
    </main>
  )
}

export default NotFoundPage
