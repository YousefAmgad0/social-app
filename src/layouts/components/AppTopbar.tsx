
import { useEffect, useState } from 'react'
import {
  Link,
  useLocation,
  useNavigate,
  type NavigateFunction,
} from 'react-router-dom'
import {
  Bell,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
} from 'lucide-react'

import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { toggleSidebar, toggleTheme } from '@/app/store/uiSlice'
import { useLogout } from '@/features/auth/hooks/useLogout'
import { useUnreadCount } from '@/features/notifications/hooks/useUnreadCount'
import type { ProfileUser } from '@/features/auth/types/auth.types'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'

interface PostSearchProps {
  locationSearch: string
  pathname: string
  navigate: NavigateFunction
}

function PostSearch({ locationSearch, pathname, navigate }: PostSearchProps) {
  const [searchTerm, setSearchTerm] = useState(
    () => new URLSearchParams(locationSearch).get('search') ?? '',
  )

  const debouncedSearch = useDebouncedValue(searchTerm)

  useEffect(() => {
    const params = new URLSearchParams(locationSearch)
    const normalizedSearch = debouncedSearch.trim()

    if (normalizedSearch) {
      params.set('search', normalizedSearch)
    } else {
      params.delete('search')
    }

    const nextSearch = params.toString()
    const currentSearch = locationSearch.replace(/^\?/, '')

    if (pathname !== '/' && normalizedSearch) {
      navigate(
        {
          pathname: '/',
          search: nextSearch ? `?${nextSearch}` : '',
        },
        { replace: true },
      )

      return
    }

    if (pathname === '/' && nextSearch !== currentSearch) {
      navigate(
        {
          pathname: '/',
          search: nextSearch ? `?${nextSearch}` : '',
        },
        { replace: true },
      )
    }
  }, [debouncedSearch, locationSearch, pathname, navigate])

  return (
    <form
      role="search"
      onSubmit={(event) => event.preventDefault()}
      className="relative hidden w-full max-w-md md:block"
    >
      <Search
        size={18}
        aria-hidden="true"
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />

      <label htmlFor="post-search" className="sr-only">
        Search posts
      </label>

      <input
        id="post-search"
        type="search"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder="Search..."
        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
      />
    </form>
  )
}

interface AppTopbarProps {
  user?: ProfileUser
}

function AppTopbar({ user }: AppTopbarProps) {
  const dispatch = useAppDispatch()
  const theme = useAppSelector((state) => state.ui.theme)
  const isSidebarOpen = useAppSelector((state) => state.ui.isSidebarOpen)

  const { logout } = useLogout()
  const { data: unreadCountData } = useUnreadCount()
  const unreadCount = unreadCountData?.data.unreadCount ?? 0

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)

  const location = useLocation()
  const navigate = useNavigate()

  function handleLogout() {
    setIsProfileMenuOpen(false)
    logout()
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => dispatch(toggleSidebar())}
          aria-label="Toggle navigation menu"
          aria-controls="app-sidebar"
          aria-expanded={isSidebarOpen}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
        >
          <Menu size={21} aria-hidden="true" />
        </button>

        <Link
          to="/"
          className="text-lg font-bold text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-600 md:hidden"
        >
          Social App
        </Link>
      </div>

      <PostSearch
        key={location.search}
        locationSearch={location.search}
        pathname={location.pathname}
        navigate={navigate}
      />

      <div className="flex items-center gap-2">
        <span
          aria-label={
            unreadCount > 0
              ? `${unreadCount} unread notifications`
              : 'Notifications'
          }
          aria-live="polite"
          aria-atomic="true"
          title={
            unreadCount > 0
              ? `${unreadCount} unread notifications`
              : 'Notifications'
          }
          className="relative inline-flex rounded-lg p-2 text-slate-500 dark:text-slate-300"
        >
          <Bell size={20} aria-hidden="true" />

          {unreadCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-red-500 px-1 py-0.5 text-[10px] font-bold leading-none text-white"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </span>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsProfileMenuOpen((open) => !open)}
            aria-label="Open profile menu"
            aria-haspopup="true"
            aria-expanded={isProfileMenuOpen}
            className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:hover:bg-slate-800"
          >
            {user?.photo ? (
              <img
                src={user.photo}
                alt=""
                className="size-9 rounded-full object-cover"
              />
            ) : (
              <span className="flex size-9 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                <UserRound size={19} aria-hidden="true" />
              </span>
            )}

            <span className="hidden max-w-28 truncate text-sm font-medium text-slate-700 dark:text-slate-200 sm:block">
              {user?.name ?? 'My Account'}
            </span>
          </button>

          {isProfileMenuOpen && (
            <div
              role="menu"
              aria-label="Profile menu"
              className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                <p className="truncate text-sm font-semibold text-slate-800 dark:text-white">
                  {user?.name ?? 'User'}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {user?.email ?? ''}
                </p>
              </div>

              <Link
                to="/profile"
                role="menuitem"
                onClick={() => setIsProfileMenuOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <UserRound size={17} aria-hidden="true" />
                My Profile
              </Link>

              <Link
                to="/settings"
                role="menuitem"
                onClick={() => setIsProfileMenuOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Settings size={17} aria-hidden="true" />
                Settings
              </Link>

              <button
                type="button"
                role="menuitem"
                onClick={() => dispatch(toggleTheme())}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {theme === 'light' ? (
                  <Moon size={17} aria-hidden="true" />
                ) : (
                  <Sun size={17} aria-hidden="true" />
                )}
                {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-600 dark:hover:bg-red-500/10"
              >
                <LogOut size={17} aria-hidden="true" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default AppTopbar
