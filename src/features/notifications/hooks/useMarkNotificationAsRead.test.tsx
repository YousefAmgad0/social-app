
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { toast } from 'sonner'

import { notificationsQueryKeys } from '@/features/notifications/queryKeys'
import { markNotificationAsRead } from '@/features/notifications/services/notificationsService'
import { useMarkNotificationAsRead } from '@/features/notifications/hooks/useMarkNotificationAsRead'
import type { MarkNotificationAsReadResponse } from '@/features/notifications/types/notification.types'

vi.mock('@/features/notifications/services/notificationsService', () => ({
  markNotificationAsRead: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
  },
}))

const mockedMarkNotificationAsRead = vi.mocked(markNotificationAsRead)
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

const createMarkAsReadResponse =
  (): MarkNotificationAsReadResponse => ({
    success: true,
    message: 'success',
    data: {
      notification: {
        _id: 'notification-1',
        recipient: {
          _id: 'user-1',
          name: 'Yousef',
          photo: 'recipient-photo.jpg',
        },
        actor: {
          _id: 'user-2',
          name: 'Ahmed',
          photo: 'actor-photo.jpg',
        },
        type: 'like_post',
        entityType: 'post',
        entityId: 'post-1',
        isRead: true,
        readAt: '2026-12-21T19:06:27.355Z',
        createdAt: '2026-12-19T19:35:28.641Z',
        entity: {
          _id: 'post-1',
          id: 'user-1',
          image: 'post-image.jpg',
          user: 'user-1',
          commentsCount: 0,
          topComment: null,
          sharesCount: 0,
          likesCount: 0,
          isShare: false,
        },
      },
    },
  })

describe('useMarkNotificationAsRead', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('marks a notification as read and invalidates related queries', async () => {
    const queryClient = createQueryClient()
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries')

    mockedMarkNotificationAsRead.mockResolvedValue(
      createMarkAsReadResponse(),
    )

    const { result } = renderHook(
      () => useMarkNotificationAsRead(),
      {
        wrapper: createWrapper(queryClient),
      },
    )

    await act(async () => {
      await result.current.mutateAsync('notification-1')
    })

    expect(mockedMarkNotificationAsRead).toHaveBeenCalledWith(
      'notification-1',
    )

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

    mockedMarkNotificationAsRead.mockRejectedValue(
      new Error('Request failed'),
    )

    const { result } = renderHook(
      () => useMarkNotificationAsRead(),
      {
        wrapper: createWrapper(queryClient),
      },
    )

    await act(async () => {
      await expect(
        result.current.mutateAsync('notification-1'),
      ).rejects.toThrow('Request failed')
    })

    await waitFor(() => {
      expect(mockedToastError).toHaveBeenCalledWith(
        'Failed to mark notification as read. Please try again.',
      )
    })

    queryClient.clear()
  })
})
