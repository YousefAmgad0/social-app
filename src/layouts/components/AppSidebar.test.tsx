import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import AppSidebar from '@/layouts/components/AppSidebar'
import { closeSidebar } from '@/app/store/uiSlice'

const mockDispatch = vi.hoisted(() => vi.fn())

const mockState = vi.hoisted(() => ({
  isSidebarOpen: false,
}))

const mockMatchMedia = vi.hoisted(() => vi.fn())

vi.mock('@/app/store/hooks', () => ({
  useAppDispatch: () => mockDispatch,
  useAppSelector: (
    selector: (state: { ui: { isSidebarOpen: boolean } }) => unknown,
  ) =>
    selector({
      ui: {
        isSidebarOpen: mockState.isSidebarOpen,
      },
    }),
}))

function renderAppSidebar() {
  return render(
    <MemoryRouter>
      <AppSidebar />
    </MemoryRouter>,
  )
}

describe('AppSidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mockState.isSidebarOpen = false

    mockMatchMedia.mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })

    vi.stubGlobal('matchMedia', mockMatchMedia)
  })

  it('hides the closed mobile sidebar from keyboard and screen reader navigation', () => {
    renderAppSidebar()

    const sidebar = document.getElementById('app-sidebar')

    expect(sidebar).toHaveAttribute('aria-hidden', 'true')
    expect(sidebar).toHaveAttribute('inert')
  })

  it('makes the mobile sidebar available and focuses the first navigation link when opened', () => {
    mockState.isSidebarOpen = true

    renderAppSidebar()

    const sidebar = document.getElementById('app-sidebar')
    const homeLink = screen.getByRole('link', { name: 'Home' })

    expect(sidebar).toHaveAttribute('aria-hidden', 'false')
    expect(sidebar).not.toHaveAttribute('inert')
    expect(homeLink).toHaveFocus()
  })

  it('keeps the sidebar available on desktop even when it is closed on mobile state', () => {
    mockMatchMedia.mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })

    renderAppSidebar()

    const sidebar = document.getElementById('app-sidebar')

    expect(sidebar).toHaveAttribute('aria-hidden', 'false')
    expect(sidebar).not.toHaveAttribute('inert')
  })

  it('dispatches closeSidebar when clicking a navigation link', () => {
    mockState.isSidebarOpen = true

    renderAppSidebar()

    fireEvent.click(screen.getByRole('link', { name: 'Explore' }))

    expect(mockDispatch).toHaveBeenCalledWith(closeSidebar())
  })

  it('renders each navigation link only once', () => {
    mockState.isSidebarOpen = true

    renderAppSidebar()

    expect(screen.getAllByRole('link', { name: 'Saved Posts' })).toHaveLength(1)
  })

  it('subscribes to and removes the desktop media query listener', () => {
    const addEventListener = vi.fn()
    const removeEventListener = vi.fn()

    mockMatchMedia.mockReturnValue({
      matches: false,
      addEventListener,
      removeEventListener,
    })

    const { unmount } = renderAppSidebar()

    expect(addEventListener).toHaveBeenCalledWith(
      'change',
      expect.any(Function),
    )

    const changeHandler = addEventListener.mock.calls[0][1]

    unmount()

    expect(removeEventListener).toHaveBeenCalledWith('change', changeHandler)
  })
})
