import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { configureStore } from '@reduxjs/toolkit'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { Provider } from 'react-redux'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import authReducer, { setStatus } from '@/features/auth/store/authSlice'
import { useUnreadCount } from '@/features/notifications/hooks/useUnreadCount'
import { getUnreadCount } from '@/features/notifications/services/notificationsService'

vi.mock('@/features/notifications/services/notificationsService', () => ({
  getUnreadCount: vi.fn(),
}))

const mockedGetUnreadCount = vi.mocked(getUnreadCount)

function createWrapper(
  queryClient: QueryClient,
  authStatus: 'idle' | 'authenticated' | 'unauthenticated',
) {
  const store = configureStore({
    reducer: {
      auth: authReducer,
    },
  })

  store.dispatch(setStatus(authStatus))

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </Provider>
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

describe('useUnreadCount', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useRealTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('does not fetch unread count when the user is not authenticated', () => {
    const queryClient = createQueryClient()

    const { result } = renderHook(() => useUnreadCount(), {
      wrapper: createWrapper(queryClient, 'unauthenticated'),
    })

    expect(result.current.isEnabled).toBe(false)
    expect(mockedGetUnreadCount).not.toHaveBeenCalled()

    queryClient.clear()
  })

  it('fetches unread count when the user is authenticated', async () => {
    const queryClient = createQueryClient()

    mockedGetUnreadCount.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        unreadCount: 45,
      },
    })

    const { result } = renderHook(() => useUnreadCount(), {
      wrapper: createWrapper(queryClient, 'authenticated'),
    })

    await waitFor(() => {
      expect(mockedGetUnreadCount).toHaveBeenCalledTimes(1)
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data?.data.unreadCount).toBe(45)

    queryClient.clear()
  })

  it('refetches unread count every 30 seconds', async () => {
    vi.useFakeTimers()

    const queryClient = createQueryClient()

    mockedGetUnreadCount.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        unreadCount: 45,
      },
    })

    const { result } = renderHook(() => useUnreadCount(), {
      wrapper: createWrapper(queryClient, 'authenticated'),
    })

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(result.current.isSuccess).toBe(true)
    expect(mockedGetUnreadCount).toHaveBeenCalledTimes(1)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000)
    })

    expect(mockedGetUnreadCount).toHaveBeenCalledTimes(2)

    queryClient.clear()
  })
})
