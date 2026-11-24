import { Link } from 'react-router-dom'

function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        <h1 className="mb-3 text-3xl font-bold text-indigo-600">Social App</h1>

        <p className="mb-6 text-gray-600">
          Our social platform is coming to life!
        </p>

        <Link
          to="/login"
          className="inline-block rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white transition-colors hover:bg-indigo-700"
        >
          Get Started
        </Link>
      </div>
    </main>
  )
}

export default HomePage
