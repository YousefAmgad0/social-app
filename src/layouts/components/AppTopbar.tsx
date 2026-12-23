import { useEffect, useRef, useState } from 'react'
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
import { useNotifications } from '@/features/notifications/hooks/useNotifications'
import { useUnreadCount } from '@/features/notifications/hooks/useUnreadCount'
import type { ProfileUser } from '@/features/auth/types/auth.types'
import NotificationItem from '@/features/notifications/components/NotificationItem'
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

  const {
    data: unreadCountData,
    isError: isUnreadCountError,
    refetch: refetchUnreadCount,
  } = useUnreadCount()

  const unreadCount = unreadCountData?.data.unreadCount

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)

  const bellButtonRef = useRef<HTMLButtonElement>(null)
  const notificationsDropdownRef = useRef<HTMLDivElement>(null)

  const profileButtonRef = useRef<HTMLButtonElement>(null)
  const profileMenuRef = useRef<HTMLDivElement>(null)

  // Accessibility: Keep a reference to the control that opens the mobile sidebar.
  const sidebarButtonRef = useRef<HTMLButtonElement>(null)

  // Accessibility: Detect when the sidebar closes so focus can return to its trigger.
  const previousSidebarOpenRef = useRef(isSidebarOpen)

  const notificationsQuery = useNotifications(isNotificationsOpen)

  const notifications =
    notificationsQuery.data?.pages
      .flatMap((page) => page.data.notifications)
      .slice(0, 5) ?? []

  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (previousSidebarOpenRef.current && !isSidebarOpen) {
      sidebarButtonRef.current?.focus()
    }

    previousSidebarOpenRef.current = isSidebarOpen
  }, [isSidebarOpen])

  useEffect(() => {
    if (!isNotificationsOpen && !isProfileMenuOpen) {
      return
    }

    function handleOutsideClick(event: PointerEvent) {
      if (!(event.target instanceof Node)) {
        return
      }

      const isOutsideNotifications =
        !notificationsDropdownRef.current?.contains(event.target) &&
        !bellButtonRef.current?.contains(event.target)

      const isOutsideProfileMenu =
        !profileMenuRef.current?.contains(event.target) &&
        !profileButtonRef.current?.contains(event.target)

      if (isOutsideNotifications) {
        setIsNotificationsOpen(false)
      }

      if (isOutsideProfileMenu) {
        setIsProfileMenuOpen(false)
      }
    }

    // Accessibility: Close open menus with Escape and restore focus to their triggers.
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') {
        return
      }

      if (isNotificationsOpen) {
        setIsNotificationsOpen(false)
        bellButtonRef.current?.focus()
      }

      if (isProfileMenuOpen) {
        setIsProfileMenuOpen(false)
        profileButtonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isNotificationsOpen, isProfileMenuOpen])

  // Accessibility: Move focus to the first menu item when the profile menu opens.
  useEffect(() => {
    if (!isProfileMenuOpen) return

    profileMenuRef.current
      ?.querySelector<HTMLElement>('[role="menuitem"]')
      ?.focus()
  }, [isProfileMenuOpen])

  // Accessibility: Support keyboard navigation between profile menu items.
  function handleProfileMenuKeyDown(
    event: React.KeyboardEvent<HTMLDivElement>,
  ) {
    const menuItems =
      profileMenuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]')

    if (!menuItems?.length) return

    const currentIndex = Array.from(menuItems).indexOf(
      document.activeElement as HTMLElement,
    )

    if (currentIndex === -1) return

    let nextIndex: number

    switch (event.key) {
      case 'ArrowDown':
        nextIndex = (currentIndex + 1) % menuItems.length
        break
      case 'ArrowUp':
        nextIndex = (currentIndex - 1 + menuItems.length) % menuItems.length
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = menuItems.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    menuItems[nextIndex].focus()
  }

  function handleLogout() {
    setIsProfileMenuOpen(false)
    logout()
  }

  function handleNotificationNavigate() {
    setIsNotificationsOpen(false)
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:px-6">
      <div className="flex items-center gap-3">
        {/* Accessibility: Expose the controlled sidebar and its expanded state. */}
        <button
          ref={sidebarButtonRef}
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
        <div className="relative">
          {/* Accessibility: Announce the unread count and dropdown state to assistive technology. */}
          <button
            ref={bellButtonRef}
            type="button"
            onClick={() => setIsNotificationsOpen((open) => !open)}
            aria-label={
              unreadCount === undefined
                ? isUnreadCountError
                  ? 'Notifications. Unread count unavailable'
                  : 'Notifications'
                : unreadCount > 0
                  ? `${unreadCount} unread notifications`
                  : 'Notifications'
            }
            aria-expanded={isNotificationsOpen}
            aria-controls="notifications-dropdown"
            title={
              unreadCount === undefined
                ? isUnreadCountError
                  ? 'Unread notification count unavailable'
                  : 'Notifications'
                : unreadCount > 0
                  ? `${unreadCount} unread notifications`
                  : 'Notifications'
            }
            className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Bell size={20} aria-hidden="true" />

            {unreadCount !== undefined && unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-red-500 px-1 py-0.5 text-[10px] font-bold leading-none text-white"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>
          {isNotificationsOpen && (
            <div
              ref={notificationsDropdownRef}
              id="notifications-dropdown"
              className="absolute right-0 top-12 z-50 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Notifications
                </h2>

                {unreadCount !== undefined && unreadCount > 0 && (
                  <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                    {unreadCount} unread
                  </span>
                )}

                {isUnreadCountError && (
                  <span className="text-xs text-red-600 dark:text-red-400">
                    Count unavailable
                  </span>
                )}
              </div>

              {isUnreadCountError && (
                <div
                  role="alert"
                  className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700"
                >
                  <p className="text-xs text-red-600 dark:text-red-400">
                    Unable to refresh unread count.
                  </p>

                  <button
                    type="button"
                    onClick={() => void refetchUnreadCount()}
                    className="shrink-0 text-xs font-medium text-indigo-600 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-indigo-400"
                  >
                    Retry
                  </button>
                </div>
              )}

              <div className="max-h-[min(28rem,70vh)] overflow-y-auto">
                {notificationsQuery.isPending && (
                  <p
                    role="status"
                    className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    Loading notifications...
                  </p>
                )}

                {notificationsQuery.isError && (
                  <div className="px-4 py-8 text-center">
                    <p className="text-sm text-red-600 dark:text-red-400">
                      Failed to load notifications.
                    </p>

                    <button
                      type="button"
                      onClick={() => notificationsQuery.refetch()}
                      className="mt-3 rounded-lg px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
                    >
                      Retry
                    </button>
                  </div>
                )}

                {!notificationsQuery.isPending &&
                  !notificationsQuery.isError &&
                  notifications.length === 0 && (
                    <p className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                      No notifications yet.
                    </p>
                  )}

                {!notificationsQuery.isPending &&
                  !notificationsQuery.isError &&
                  notifications.length > 0 && (
                    <div>
                      {notifications.map((notification) => (
                        <NotificationItem
                          key={notification._id}
                          notification={notification}
                          onNavigate={handleNotificationNavigate}
                        />
                      ))}
                    </div>
                  )}
              </div>

              <div className="border-t border-slate-200 p-2 dark:border-slate-700">
                <Link
                  to="/notifications"
                  onClick={handleNotificationNavigate}
                  className="block rounded-lg px-3 py-2.5 text-center text-sm font-semibold text-indigo-600 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
                >
                  View all notifications
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          {/* Accessibility: Identify this button as the trigger for a menu. */}
          <button
            type="button"
            ref={profileButtonRef}
            onClick={() => setIsProfileMenuOpen((open) => !open)}
            aria-label="Open profile menu"
            aria-haspopup="menu"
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
              ref={profileMenuRef}
              role="menu"
              aria-label="Profile menu"
              onKeyDown={handleProfileMenuKeyDown}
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
