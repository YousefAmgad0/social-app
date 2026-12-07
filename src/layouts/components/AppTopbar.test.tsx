
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import AppTopbar from '@/layouts/components/AppTopbar'

const mockDispatch = vi.fn()
const mockLogout = vi.fn()

vi.mock('@/app/store/hooks', () => ({
  useAppDispatch: () => mockDispatch,
  useAppSelector: (selector: (state: { ui: { theme: string; isSidebarOpen: boolean } }) => unknown) =>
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

describe('AppTopbar search', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the search input', () => {
    renderAppTopbar()

    expect(screen.getByRole('searchbox', { name: 'Search posts' })).toBeInTheDocument()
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

    expect(
      screen.getByRole('searchbox', { name: 'Search posts' }),
    ).toHaveValue('react')
  })
})
