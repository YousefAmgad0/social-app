import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useRestoreSession } from '@/features/auth/hooks/useRestoreSession'
import { getMyProfile } from '@/features/auth/services/authService'
import { getToken } from '@/features/auth/services/tokenStorage'
import { setStatus } from '@/features/auth/store/authSlice'

const { mockDispatch } = vi.hoisted(() => ({
  mockDispatch: vi.fn(),
}))

vi.mock('@/app/store/hooks', () => ({
  useAppDispatch: () => mockDispatch,
}))

vi.mock('@/features/auth/services/authService', () => ({
  getMyProfile: vi.fn(),
}))

vi.mock('@/features/auth/services/tokenStorage', () => ({
  getToken: vi.fn(),
}))

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })
}

describe('useRestoreSession', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    vi.mocked(getToken).mockReturnValue('test-token')
  })

  it('marks the user as authenticated when session restoration succeeds', async () => {
    const queryClient = createQueryClient()
    const user = {
      _id: 'user-1',
      name: 'Test User',
    }

    vi.mocked(getMyProfile).mockResolvedValue({
      data: {
        user,
      },
    } as Awaited<ReturnType<typeof getMyProfile>>)

    const { result } = renderHook(() => useRestoreSession(), {
      wrapper: createWrapper(queryClient),
    })

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true)
    })

    expect(mockDispatch).toHaveBeenCalledWith(setStatus('authenticated'))

    queryClient.clear()
  })

  it('keeps the session token when restoration fails temporarily', async () => {
    const queryClient = createQueryClient()

    vi.mocked(getMyProfile).mockRejectedValue(new Error('Network Error'))

    const { result } = renderHook(() => useRestoreSession(), {
      wrapper: createWrapper(queryClient),
    })

    await waitFor(() => {
      expect(result.current.restoreError).toBeInstanceOf(Error)
    })

    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.isRestoring).toBe(false)

    expect(mockDispatch).not.toHaveBeenCalledWith(setStatus('unauthenticated'))

    expect(getToken).toHaveBeenCalled()

    queryClient.clear()
  })

  it('retries session restoration and authenticates the user after success', async () => {
    const queryClient = createQueryClient()
    const user = {
      _id: 'user-1',
      name: 'Test User',
    }

    vi.mocked(getMyProfile)
      .mockRejectedValueOnce(new Error('Network Error'))
      .mockResolvedValueOnce({
        data: {
          user,
        },
      } as Awaited<ReturnType<typeof getMyProfile>>)

    const { result } = renderHook(() => useRestoreSession(), {
      wrapper: createWrapper(queryClient),
    })

    await waitFor(() => {
      expect(result.current.restoreError).toBeInstanceOf(Error)
    })

    await act(async () => {
      await result.current.retryRestore()
    })

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true)
    })

    expect(getMyProfile).toHaveBeenCalledTimes(2)
    expect(mockDispatch).toHaveBeenCalledWith(setStatus('authenticated'))

    queryClient.clear()
  })

  it('marks the user as unauthenticated when no token exists', async () => {
    const queryClient = createQueryClient()

    vi.mocked(getToken).mockReturnValue(null)

    const { result } = renderHook(() => useRestoreSession(), {
      wrapper: createWrapper(queryClient),
    })

    await waitFor(() => {
      expect(mockDispatch).toHaveBeenCalledWith(setStatus('unauthenticated'))
    })

    expect(result.current.isRestoring).toBe(false)
    expect(getMyProfile).not.toHaveBeenCalled()

    queryClient.clear()
  })
})
