import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'

import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { closeSidebar } from '@/app/store/uiSlice'
import { useRestoreSession } from '@/features/auth/hooks/useRestoreSession'
import AppSidebar from '@/layouts/components/AppSidebar'
import AppTopbar from '@/layouts/components/AppTopbar'

function AppLayout() {
  const dispatch = useAppDispatch()
  const isSidebarOpen = useAppSelector((state) => state.ui.isSidebarOpen)
  const { user } = useRestoreSession()

  useEffect(() => {
    if (!isSidebarOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        dispatch(closeSidebar())
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isSidebarOpen, dispatch])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-indigo-600 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => dispatch(closeSidebar())}
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
        />
      )}

      <AppSidebar />

      <div className="min-h-screen md:ml-64">
        <AppTopbar user={user} />

        <main
          id="main-content"
          tabIndex={-1}
          className="min-h-[calc(100vh-4rem)] p-4 focus:outline-none sm:p-6"
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
