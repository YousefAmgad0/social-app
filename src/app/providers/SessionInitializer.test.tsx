import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import SessionInitializer from '@/app/providers/SessionInitializer'

const { mockUseRestoreSession, mockRetryRestore } = vi.hoisted(() => ({
  mockUseRestoreSession: vi.fn(),
  mockRetryRestore: vi.fn(),
}))

vi.mock('@/features/auth/hooks/useRestoreSession', () => ({
  useRestoreSession: mockUseRestoreSession,
}))

describe('SessionInitializer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders children when there is no restoration error', () => {
    mockUseRestoreSession.mockReturnValue({
      isRestoring: false,
      restoreError: null,
      retryRestore: mockRetryRestore,
    })

    render(
      <SessionInitializer>
        <div>Application content</div>
      </SessionInitializer>,
    )

    expect(screen.getByText('Application content')).toBeInTheDocument()
  })

  it('renders the loading screen while restoring the session', () => {
    mockUseRestoreSession.mockReturnValue({
      isRestoring: true,
      restoreError: null,
      retryRestore: mockRetryRestore,
    })

    render(
      <SessionInitializer>
        <div>Application content</div>
      </SessionInitializer>,
    )

    expect(screen.getByRole('status')).toHaveTextContent('Restoring session...')

    expect(screen.queryByText('Application content')).not.toBeInTheDocument()
  })

  it('renders an error message and retries session restoration', () => {
    mockUseRestoreSession.mockReturnValue({
      isRestoring: false,
      restoreError: new Error('Network Error'),
      retryRestore: mockRetryRestore,
    })

    render(
      <SessionInitializer>
        <div>Application content</div>
      </SessionInitializer>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      "We couldn't connect to the server.",
    )

    fireEvent.click(screen.getByRole('button', { name: 'Try Again' }))

    expect(mockRetryRestore).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('Application content')).not.toBeInTheDocument()
  })
})
