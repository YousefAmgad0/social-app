//بيمنع ظهور صفحات التطبيق قبل انتهاء استعادة الجلسة

import type { PropsWithChildren } from 'react'

import { useRestoreSession } from '@/features/auth/hooks/useRestoreSession'
import AuthLoading from '@/app/components/AuthLoading'

function SessionInitializer({ children }: PropsWithChildren) {
  const { isRestoring, restoreError, retryRestore } = useRestoreSession()

  if (isRestoring) {
    return <AuthLoading />
  }

  if (restoreError) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-bold">Unable to restore your session</h1>

        <p role="alert" className="max-w-md text-sm text-gray-500">
          We couldn't connect to the server. Check your internet connection and
          try again. Your saved session has not been removed.
        </p>

        <button
          type="button"
          onClick={() => void retryRestore()}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Try Again
        </button>
      </main>
    )
  }

  return children
}

export default SessionInitializer
