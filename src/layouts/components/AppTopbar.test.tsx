import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import AppTopbar from '@/layouts/components/AppTopbar'
import { useUnreadCount } from '@/features/notifications/hooks/useUnreadCount'

const mockDispatch = vi.fn()
const mockLogout = vi.fn()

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
        isSidebarOpen: false,
      },
    }),
}))

vi.mock('@/app/store/uiSlice', () => ({
  toggleSidebar: vi.fn(),
  toggleTheme: vi.fn(),
}))

vi.mock('@/features/auth/hooks/useLogout', () => ({
  useLogout: () => ({
    logout: mockLogout,
  }),
}))

vi.mock('@/features/notifications/hooks/useUnreadCount', () => ({
  useUnreadCount: vi.fn(),
}))

const mockedUseUnreadCount = vi.mocked(useUnreadCount)

function setUnreadCount(count: number) {
  mockedUseUnreadCount.mockReturnValue({
    data: {
      data: {
        unreadCount: count,
      },
    },
  } as ReturnType<typeof useUnreadCount>)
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
  return render(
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
    </MemoryRouter>,
  )
}

describe('AppTopbar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setUnreadCount(0)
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
})
