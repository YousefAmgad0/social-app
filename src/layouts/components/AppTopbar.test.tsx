import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import AppTopbar from '@/layouts/components/AppTopbar'
import { useUnreadCount } from '@/features/notifications/hooks/useUnreadCount'
import { useNotifications } from '@/features/notifications/hooks/useNotifications'
import type { Notification } from '@/features/notifications/types/notification.types'

const mockDispatch = vi.fn()
const mockLogout = vi.fn()
const mockUseNotifications = vi.hoisted(() => vi.fn())
const mockState = vi.hoisted(() => ({
  isSidebarOpen: false,
}))

vi.mock('@/features/notifications/hooks/useNotifications', () => ({
  useNotifications: mockUseNotifications,
}))

vi.mock('@/app/store/hooks', () => ({
  useAppDispatch: () => mockDispatch,
  useAppSelector: (
    selector: (state: {
      ui: { theme: string; isSidebarOpen: boolean }
    }) => unknown,
  ) =>
    selector({
      ui: {
        theme: 'light',
        isSidebarOpen: mockState.isSidebarOpen,
      },
    }),
}))

vi.mock('@/app/store/uiSlice', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/app/store/uiSlice')>()

  return {
    ...actual,
    toggleSidebar: vi.fn(),
    toggleTheme: vi.fn(),
  }
})

vi.mock('@/features/auth/hooks/useLogout', () => ({
  useLogout: () => ({
    logout: mockLogout,
  }),
}))

vi.mock('@/features/notifications/hooks/useUnreadCount', () => ({
  useUnreadCount: vi.fn(),
}))

const mockedUseUnreadCount = vi.mocked(useUnreadCount)

const notificationFixture: Notification = {
  _id: 'notification-1',
  recipient: {
    _id: 'user-1',
    name: 'Yousef',
    photo: 'https://example.com/yousef.jpg',
  },
  actor: {
    _id: 'user-2',
    name: 'Sara Ahmed',
    photo: 'https://example.com/sara.jpg',
  },
  type: 'like_post',
  entityType: 'post',
  entityId: 'post-1',
  isRead: false,
  createdAt: '2026-12-20T10:00:00.000Z',
  entity: {
    _id: 'post-1',
    id: 'post-1',
    image: 'https://example.com/post.jpg',
    body: 'My first post',
    user: 'user-1',
    commentsCount: 0,
    topComment: null,
    sharesCount: 0,
    likesCount: 1,
    isShare: false,
  },
}

const mockedUseNotifications = vi.mocked(useNotifications)

function setNotifications(notifications: Notification[] = []) {
  mockedUseNotifications.mockReturnValue({
    data: {
      pages: [
        {
          data: {
            notifications,
          },
        },
      ],
      pageParams: [1],
    },
    isPending: false,
    isError: false,
    refetch: vi.fn(),
  } as unknown as ReturnType<typeof useNotifications>)
}

function setNotificationsLoading() {
  mockedUseNotifications.mockReturnValue({
    data: undefined,
    isPending: true,
    isError: false,
    refetch: vi.fn(),
  } as unknown as ReturnType<typeof useNotifications>)
}

function setNotificationsError() {
  const refetch = vi.fn()

  mockedUseNotifications.mockReturnValue({
    data: undefined,
    isPending: false,
    isError: true,
    refetch,
  } as unknown as ReturnType<typeof useNotifications>)

  return refetch
}

function setUnreadCount(count: number) {
  mockedUseUnreadCount.mockReturnValue({
    data: {
      data: {
        unreadCount: count,
      },
    },
    isPending: false,
    isError: false,
    refetch: vi.fn(),
  } as unknown as ReturnType<typeof useUnreadCount>)
}

function setUnreadCountError(count?: number) {
  const refetch = vi.fn()

  mockedUseUnreadCount.mockReturnValue({
    data:
      count === undefined
        ? undefined
        : {
            data: {
              unreadCount: count,
            },
          },
    isPending: false,
    isError: true,
    refetch,
  } as unknown as ReturnType<typeof useUnreadCount>)

  return refetch
}

function LocationDisplay() {
  const location = useLocation()

  return (
    <p data-testid="current-location">
      {location.pathname}
      {location.search}
    </p>
  )
}

function renderAppTopbar(initialEntry = '/') {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  function renderApp() {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route
              path="*"
              element={
                <>
                  <AppTopbar />
                  <LocationDisplay />
                </>
              }
            />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    )
  }

  const view = render(renderApp())

  return {
    ...view,
    rerenderApp: () => view.rerender(renderApp()),
  }
}

describe('AppTopbar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockState.isSidebarOpen = false
    setUnreadCount(0)
    setNotifications()
  })

  it('renders the search input', () => {
    renderAppTopbar()

    expect(
      screen.getByRole('searchbox', { name: 'Search posts' }),
    ).toBeInTheDocument()
  })

  it('updates the URL after the debounce delay', async () => {
    renderAppTopbar()

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search posts' }), {
      target: { value: 'react' },
    })

    await waitFor(() => {
      expect(screen.getByTestId('current-location')).toHaveTextContent(
        '/?search=react',
      )
    })
  })

  it('navigates to Home when searching from another page', async () => {
    renderAppTopbar('/profile')

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search posts' }), {
      target: { value: 'javascript' },
    })

    await waitFor(() => {
      expect(screen.getByTestId('current-location')).toHaveTextContent(
        '/?search=javascript',
      )
    })
  })

  it('keeps the existing sort parameter when searching', async () => {
    renderAppTopbar('/?sort=most-liked')

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search posts' }), {
      target: { value: 'react' },
    })

    await waitFor(() => {
      expect(screen.getByTestId('current-location')).toHaveTextContent(
        '/?sort=most-liked&search=react',
      )
    })
  })

  it('loads the search value from the URL', () => {
    renderAppTopbar('/?search=react')

    expect(screen.getByRole('searchbox', { name: 'Search posts' })).toHaveValue(
      'react',
    )
  })

  it('does not display the unread badge when the count is zero', () => {
    setUnreadCount(0)

    renderAppTopbar()

    expect(screen.getByLabelText('Notifications')).toBeInTheDocument()
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })

  it('displays the unread count in the badge', () => {
    setUnreadCount(5)

    renderAppTopbar()

    expect(screen.getByLabelText('5 unread notifications')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('displays 99+ when the unread count exceeds 99', () => {
    setUnreadCount(120)

    renderAppTopbar()

    expect(
      screen.getByLabelText('120 unread notifications'),
    ).toBeInTheDocument()

    expect(screen.getByText('99+')).toBeInTheDocument()
  })

  it('shows an unavailable state when loading the unread count fails', () => {
    setUnreadCountError()

    renderAppTopbar()

    const bellButton = screen.getByRole('button', {
      name: 'Notifications. Unread count unavailable',
    })

    expect(bellButton).toBeInTheDocument()

    fireEvent.click(bellButton)

    expect(screen.getByText('Count unavailable')).toBeInTheDocument()
    expect(
      screen.getByText('Unable to refresh unread count.'),
    ).toBeInTheDocument()
  })

  it('keeps the cached unread count when refreshing it fails', () => {
    setUnreadCountError(5)

    renderAppTopbar()

    expect(
      screen.getByRole('button', { name: '5 unread notifications' }),
    ).toBeInTheDocument()

    expect(screen.getByText('5')).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', { name: '5 unread notifications' }),
    )

    expect(screen.getByText('5 unread')).toBeInTheDocument()
    expect(screen.getByText('Count unavailable')).toBeInTheDocument()
  })

  it('retries fetching the unread count when clicking Retry', () => {
    const refetch = setUnreadCountError()

    renderAppTopbar()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Notifications. Unread count unavailable',
      }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(refetch).toHaveBeenCalledTimes(1)
  })

  it('opens the notifications dropdown when clicking the bell', () => {
    renderAppTopbar()

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))

    expect(
      screen.getByRole('heading', { name: 'Notifications' }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Notifications' }),
    ).toHaveAttribute('aria-expanded', 'true')
  })

  it('closes the notifications dropdown when clicking the bell again', () => {
    renderAppTopbar()

    const bellButton = screen.getByRole('button', { name: 'Notifications' })

    fireEvent.click(bellButton)

    expect(
      screen.getByRole('heading', { name: 'Notifications' }),
    ).toBeInTheDocument()

    fireEvent.click(bellButton)

    expect(
      screen.queryByRole('heading', { name: 'Notifications' }),
    ).not.toBeInTheDocument()
  })

  it('displays notifications in the dropdown', () => {
    setNotifications([notificationFixture])

    renderAppTopbar()

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))

    expect(screen.getByText('Sara Ahmed')).toBeInTheDocument()
    expect(screen.getByText('liked your post')).toBeInTheDocument()
  })

  it('displays a loading state while fetching notifications', () => {
    setNotificationsLoading()

    renderAppTopbar()

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading notifications...',
    )
  })

  it('displays an error state when fetching notifications fails', () => {
    setNotificationsError()

    renderAppTopbar()

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))

    expect(
      screen.getByText('Failed to load notifications.'),
    ).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
  })

  it('displays an empty state when there are no notifications', () => {
    setNotifications([])

    renderAppTopbar()

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))

    expect(screen.getByText('No notifications yet.')).toBeInTheDocument()
  })

  it('retries fetching notifications when clicking Retry', () => {
    const refetch = setNotificationsError()

    renderAppTopbar()

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(refetch).toHaveBeenCalledTimes(1)
  })

  it('closes the dropdown and restores focus to the bell when pressing Escape', () => {
    renderAppTopbar()

    const bellButton = screen.getByRole('button', { name: 'Notifications' })

    fireEvent.click(bellButton)

    expect(
      screen.getByRole('heading', { name: 'Notifications' }),
    ).toBeInTheDocument()

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(
      screen.queryByRole('heading', { name: 'Notifications' }),
    ).not.toBeInTheDocument()

    expect(bellButton).toHaveFocus()
  })

  it('closes the dropdown when clicking outside it', () => {
    renderAppTopbar()

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))

    expect(
      screen.getByRole('heading', { name: 'Notifications' }),
    ).toBeInTheDocument()

    fireEvent.pointerDown(document.body)

    expect(
      screen.queryByRole('heading', { name: 'Notifications' }),
    ).not.toBeInTheDocument()
  })

  it('navigates to notifications page and closes the dropdown when clicking View all', async () => {
    renderAppTopbar()

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))

    fireEvent.click(
      screen.getByRole('link', { name: 'View all notifications' }),
    )

    await waitFor(() => {
      expect(screen.getByTestId('current-location')).toHaveTextContent(
        '/notifications',
      )
    })

    expect(
      screen.queryByRole('heading', { name: 'Notifications' }),
    ).not.toBeInTheDocument()
  })

  it('fetches notifications only when the dropdown is open', () => {
    renderAppTopbar()

    expect(mockedUseNotifications).toHaveBeenCalledWith(false)

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))

    expect(mockedUseNotifications).toHaveBeenLastCalledWith(true)
  })

  it('displays a maximum of five notifications', () => {
    const notifications = Array.from({ length: 6 }, (_, index) => ({
      ...notificationFixture,
      _id: `notification-${index + 1}`,
      actor: {
        ...notificationFixture.actor,
        _id: `user-${index + 2}`,
        name: `Actor ${index + 1}`,
      },
    }))

    setNotifications(notifications)

    renderAppTopbar()

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))

    for (let index = 1; index <= 5; index++) {
      expect(screen.getByText(`Actor ${index}`)).toBeInTheDocument()
    }

    expect(screen.queryByText('Actor 6')).not.toBeInTheDocument()
  })

  it('opens the profile menu and focuses the first menu item', () => {
    renderAppTopbar()

    fireEvent.click(screen.getByRole('button', { name: 'Open profile menu' }))

    const menu = screen.getByRole('menu', { name: 'Profile menu' })
    const profileLink = screen.getByRole('menuitem', { name: 'My Profile' })

    expect(menu).toBeInTheDocument()
    expect(profileLink).toHaveFocus()
  })

  it('moves focus through profile menu items with ArrowDown and ArrowUp', () => {
    renderAppTopbar()

    fireEvent.click(screen.getByRole('button', { name: 'Open profile menu' }))

    const profileLink = screen.getByRole('menuitem', { name: 'My Profile' })
    const settingsLink = screen.getByRole('menuitem', { name: 'Settings' })

    fireEvent.keyDown(profileLink, { key: 'ArrowDown' })
    expect(settingsLink).toHaveFocus()

    fireEvent.keyDown(settingsLink, { key: 'ArrowUp' })
    expect(profileLink).toHaveFocus()
  })

  it('moves focus to the first item with Home', () => {
    renderAppTopbar()

    fireEvent.click(screen.getByRole('button', { name: 'Open profile menu' }))

    const profileLink = screen.getByRole('menuitem', { name: 'My Profile' })
    const logoutButton = screen.getByRole('menuitem', { name: 'Logout' })

    fireEvent.keyDown(profileLink, { key: 'End' })
    expect(logoutButton).toHaveFocus()

    fireEvent.keyDown(logoutButton, { key: 'Home' })
    expect(profileLink).toHaveFocus()
  })

  it('closes the profile menu with Escape and restores focus to its trigger', () => {
    renderAppTopbar()

    const trigger = screen.getByRole('button', { name: 'Open profile menu' })

    fireEvent.click(trigger)

    expect(
      screen.getByRole('menu', { name: 'Profile menu' }),
    ).toBeInTheDocument()

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(
      screen.queryByRole('menu', { name: 'Profile menu' }),
    ).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('restores focus to the sidebar trigger when the sidebar closes', () => {
    const { rerenderApp } = renderAppTopbar()

    const sidebarButton = screen.getByRole('button', {
      name: 'Toggle navigation menu',
    })

    mockState.isSidebarOpen = true
    rerenderApp()

    expect(sidebarButton).toHaveAttribute('aria-expanded', 'true')

    mockState.isSidebarOpen = false
    rerenderApp()

    expect(sidebarButton).toHaveAttribute('aria-expanded', 'false')
    expect(sidebarButton).toHaveFocus()
  })
  it('positions the notifications dropdown within the viewport', () => {
    renderAppTopbar()

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))

    const dropdown = document.getElementById('notifications-dropdown')

    expect(dropdown).toHaveClass('fixed', 'right-4', 'top-16')
    expect(dropdown).not.toHaveClass('absolute', 'right-0')
  })
})
