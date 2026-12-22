
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { toast } from 'sonner'

import { notificationsQueryKeys } from '@/features/notifications/queryKeys'
import { markAllNotificationsAsRead } from '@/features/notifications/services/notificationsService'
import { useMarkAllNotificationsAsRead } from '@/features/notifications/hooks/useMarkAllNotificationsAsRead'

vi.mock('@/features/notifications/services/notificationsService', () => ({
  markAllNotificationsAsRead: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
  },
}))

const mockedMarkAllNotificationsAsRead = vi.mocked(
  markAllNotificationsAsRead,
)
const mockedToastError = vi.mocked(toast.error)

function createWrapper(queryClient: QueryClient) {
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  })
}

describe('useMarkAllNotificationsAsRead', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('marks all notifications as read and invalidates related queries', async () => {
    const queryClient = createQueryClient()
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries')

    mockedMarkAllNotificationsAsRead.mockResolvedValue({
      success: true,
      message: 'success',
      data: {
        modifiedCount: 44,
      },
    })

    const { result } = renderHook(
      () => useMarkAllNotificationsAsRead(),
      {
        wrapper: createWrapper(queryClient),
      },
    )

    await act(async () => {
      await result.current.mutateAsync()
    })

    expect(mockedMarkAllNotificationsAsRead).toHaveBeenCalledTimes(1)

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: notificationsQueryKeys.lists(),
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: notificationsQueryKeys.unreadCount(),
    })

    expect(invalidateQueriesSpy).toHaveBeenCalledTimes(2)
    expect(mockedToastError).not.toHaveBeenCalled()

    queryClient.clear()
  })

  it('shows an error toast when the request fails', async () => {
    const queryClient = createQueryClient()

    mockedMarkAllNotificationsAsRead.mockRejectedValue(
      new Error('Request failed'),
    )

    const { result } = renderHook(
      () => useMarkAllNotificationsAsRead(),
      {
        wrapper: createWrapper(queryClient),
      },
    )

    await act(async () => {
      await expect(
        result.current.mutateAsync(),
      ).rejects.toThrow('Request failed')
    })

    await waitFor(() => {
      expect(mockedToastError).toHaveBeenCalledWith(
        'Failed to mark all notifications as read. Please try again.',
      )
    })

    queryClient.clear()
  })
})
