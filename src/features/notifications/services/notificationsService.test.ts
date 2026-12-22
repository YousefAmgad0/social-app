import { beforeEach, describe, expect, it, vi } from 'vitest'

import axiosInstance from '@/shared/lib/axios'
import {
  getNotifications,
  getUnreadCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '@/features/notifications/services/notificationsService'

vi.mock('@/shared/lib/axios', () => ({
  default: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}))

const mockedGet = vi.mocked(axiosInstance.get)
const mockedPatch = vi.mocked(axiosInstance.patch)

describe('getNotifications', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches notifications with the correct pagination params', async () => {
    const response = {
      success: true,
      message: 'success',
      data: {
        notifications: [],
      },
      meta: {
        feedMode: 'page',
        pagination: {
          currentPage: 1,
          limit: 10,
          total: 45,
          numberOfPages: 5,
          nextPage: 2,
        },
      },
    }

    mockedGet.mockResolvedValue({ data: response } as never)

    const result = await getNotifications({
      page: 1,
      limit: 10,
    })

    expect(mockedGet).toHaveBeenCalledTimes(1)
    expect(mockedGet).toHaveBeenCalledWith('/notifications', {
      params: {
        unread: false,
        page: 1,
        limit: 10,
      },
    })
    expect(result).toEqual(response)
  })

  it('handles an empty notifications response without nextPage', async () => {
    const response = {
      success: true,
      message: 'success',
      data: {
        notifications: [],
      },
      meta: {
        feedMode: 'page',
        pagination: {
          currentPage: 1,
          limit: 10,
          total: 0,
          numberOfPages: 0,
        },
      },
    }

    mockedGet.mockResolvedValue({ data: response } as never)

    const result = await getNotifications({
      page: 1,
      limit: 10,
    })

    expect(result.data.notifications).toEqual([])
    expect(result.meta.pagination.nextPage).toBeUndefined()
  })
})

describe('getUnreadCount', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches the unread notifications count', async () => {
    const response = {
      success: true,
      message: 'success',
      data: {
        unreadCount: 45,
      },
    }

    mockedGet.mockResolvedValue({ data: response } as never)

    const result = await getUnreadCount()

    expect(mockedGet).toHaveBeenCalledTimes(1)
    expect(mockedGet).toHaveBeenCalledWith('/notifications/unread-count')
    expect(result).toEqual(response)
  })
})

describe('markNotificationAsRead', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('marks one notification as read using its ID', async () => {
    const response = {
      success: true,
      message: 'success',
      data: {
        notification: {
          _id: 'notification-123',
          recipient: {
            _id: 'user-123',
            name: 'Yousef',
            photo: 'recipient-photo.jpg',
          },
          actor: {
            _id: 'user-456',
            name: 'Hagar',
            photo: 'actor-photo.jpg',
          },
          type: 'like_post',
          entityType: 'post',
          entityId: 'post-123',
          isRead: true,
          readAt: '2026-12-21T19:06:27.355Z',
          createdAt: '2026-12-19T19:35:28.641Z',
          entity: {
            _id: 'post-123',
            id: 'user-123',
            image: 'post-image.jpg',
            user: 'user-123',
            commentsCount: 0,
            topComment: null,
            sharesCount: 0,
            likesCount: 0,
            isShare: false,
          },
        },
      },
    }

    mockedPatch.mockResolvedValue({ data: response } as never)

    const result = await markNotificationAsRead('notification-123')

    expect(mockedPatch).toHaveBeenCalledTimes(1)
    expect(mockedPatch).toHaveBeenCalledWith(
      '/notifications/notification-123/read',
    )
    expect(result).toEqual(response)
    expect(result.data.notification.isRead).toBe(true)
  })
})

describe('markAllNotificationsAsRead', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('marks all notifications as read', async () => {
    const response = {
      success: true,
      message: 'success',
      data: {
        modifiedCount: 44,
      },
    }

    mockedPatch.mockResolvedValue({ data: response } as never)

    const result = await markAllNotificationsAsRead()

    expect(mockedPatch).toHaveBeenCalledTimes(1)
    expect(mockedPatch).toHaveBeenCalledWith('/notifications/read-all')
    expect(result).toEqual(response)
    expect(result.data.modifiedCount).toBe(44)
  })

  it('handles a response when no notifications need updating', async () => {
    const response = {
      success: true,
      message: 'success',
      data: {
        modifiedCount: 0,
      },
    }

    mockedPatch.mockResolvedValue({ data: response } as never)

    const result = await markAllNotificationsAsRead()

    expect(result.data.modifiedCount).toBe(0)
  })
})
