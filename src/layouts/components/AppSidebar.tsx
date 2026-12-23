import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Bookmark, Compass, Home, Settings, UserRound, X } from 'lucide-react'

import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { closeSidebar } from '@/app/store/uiSlice'

const DESKTOP_MEDIA_QUERY = '(min-width: 768px)'

const navigationLinks = [
  { label: 'Home', path: '/', icon: Home, end: true },
  { label: 'Explore', path: '/explore', icon: Compass },
  { label: 'Saved Posts', path: '/saved', icon: Bookmark },
  { label: 'My Profile', path: '/profile', icon: UserRound },
  { label: 'Settings', path: '/settings', icon: Settings },
]

function AppSidebar() {
  const dispatch = useAppDispatch()
  const isSidebarOpen = useAppSelector((state) => state.ui.isSidebarOpen)

  const [isDesktop, setIsDesktop] = useState(
    () => window.matchMedia(DESKTOP_MEDIA_QUERY).matches,
  )

  const sidebarRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY)

    // Update desktop state only when the viewport crosses the media query breakpoint.
    function handleChange(event: MediaQueryListEvent) {
      setIsDesktop(event.matches)
    }

    mediaQuery.addEventListener('change', handleChange)

    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [])

  // Accessibility: Move focus to the first navigation link when the mobile sidebar opens.
  useEffect(() => {
    if (!isSidebarOpen || isDesktop) return

    sidebarRef.current?.querySelector<HTMLElement>('nav a[href]')?.focus()
  }, [isSidebarOpen, isDesktop])

  const isAvailable = isDesktop || isSidebarOpen

  // Accessibility: Hide the closed mobile sidebar from keyboard and screen reader navigation.
  return (
    <aside
      ref={sidebarRef}
      id="app-sidebar"
      aria-label="Main sidebar"
      aria-hidden={!isAvailable}
      inert={!isAvailable}
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 dark:border-slate-800 dark:bg-slate-950 md:translate-x-0 ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6 dark:border-slate-800">
        <NavLink
          to="/"
          onClick={() => dispatch(closeSidebar())}
          className="text-2xl font-bold text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
        >
          Social App
        </NavLink>

        <button
          type="button"
          onClick={() => dispatch(closeSidebar())}
          aria-label="Close navigation menu"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:hover:bg-slate-800 md:hidden"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Main navigation" className="flex-1 space-y-2 p-4">
        {navigationLinks.map(({ label, path, icon: Icon, end }) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            onClick={() => dispatch(closeSidebar())}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`
            }
          >
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Social App
      </div>
    </aside>
  )
}

export default AppSidebar
