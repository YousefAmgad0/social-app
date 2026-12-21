import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { vi, beforeEach, describe, expect, it } from 'vitest'

import { useLogout } from '@/features/auth/hooks/useLogout'
import { removeToken } from '@/features/auth/services/tokenStorage'
import { authQueryKeys } from '@/features/auth/queryKeys'
import { notificationsQueryKeys } from '@/features/notifications/queryKeys'

const { mockDispatch, mockNavigate } = vi.hoisted(() => ({
  mockDispatch: vi.fn(),
  mockNavigate: vi.fn(),
}))

vi.mock('@/app/store/hooks', () => ({
  useAppDispatch: () => mockDispatch,
}))

vi.mock('@/features/auth/services/tokenStorage', () => ({
  removeToken: vi.fn(),
}))

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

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

describe('useLogout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('clears authentication and notifications data on logout', () => {
    const queryClient = createQueryClient()

    queryClient.setQueryData(authQueryKeys.session(), {
      user: { id: 'user-1' },
    })

    queryClient.setQueryData(notificationsQueryKeys.list(false), {
      notifications: [],
    })

    queryClient.setQueryData(notificationsQueryKeys.unreadCount(), {
      unreadCount: 5,
    })

    const { result } = renderHook(() => useLogout(), {
      wrapper: createWrapper(queryClient),
    })

    act(() => {
      result.current.logout()
    })

    expect(removeToken).toHaveBeenCalledTimes(1)

    expect(
      queryClient.getQueryCache().find({
        queryKey: authQueryKeys.session(),
      }),
    ).toBeUndefined()

    expect(
      queryClient.getQueryCache().findAll({
        queryKey: notificationsQueryKeys.all,
      }),
    ).toHaveLength(0)

    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'auth/setStatus',
      payload: 'unauthenticated',
    })

    expect(mockNavigate).toHaveBeenCalledWith('/login', {
      replace: true,
    })

    queryClient.clear()
  })
})
