import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import ErrorBoundary from '@/app/components/ErrorBoundary'

const { mockConsoleError } = vi.hoisted(() => ({
  mockConsoleError: vi.fn(),
}))

vi.spyOn(console, 'error').mockImplementation(mockConsoleError)

let shouldThrow = false

function TestComponent() {
  if (shouldThrow) {
    throw new Error('Test rendering error')
  }

  return <p>Application content</p>
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    shouldThrow = false
    mockConsoleError.mockClear()
  })

  it('renders children when no error occurs', () => {
    render(
      <ErrorBoundary>
        <TestComponent />
      </ErrorBoundary>,
    )

    expect(screen.getByText('Application content')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('renders fallback UI when a child throws an error', () => {
    shouldThrow = true

    render(
      <ErrorBoundary>
        <TestComponent />
      </ErrorBoundary>,
    )

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText('Something went wrong!')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Try Again' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Reload Page' }),
    ).toBeInTheDocument()
  })

  it('logs the caught error', () => {
    shouldThrow = true

    render(
      <ErrorBoundary>
        <TestComponent />
      </ErrorBoundary>,
    )

    expect(mockConsoleError).toHaveBeenCalledWith(
      'Application error:',
      expect.any(Error),
      expect.objectContaining({
        componentStack: expect.any(String),
      }),
    )
  })

  it('tries rendering children again when Try Again is clicked', () => {
    shouldThrow = true

    const { rerender } = render(
      <ErrorBoundary>
        <TestComponent />
      </ErrorBoundary>,
    )

    expect(screen.getByRole('alert')).toBeInTheDocument()

    shouldThrow = false

    fireEvent.click(screen.getByRole('button', { name: 'Try Again' }))

    rerender(
      <ErrorBoundary>
        <TestComponent />
      </ErrorBoundary>,
    )

    expect(screen.getByText('Application content')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
