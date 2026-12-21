import { beforeEach, describe, expect, it, vi } from 'vitest'

import axiosInstance from '@/shared/lib/axios'
import {
  getNotifications,
  getUnreadCount,
} from '@/features/notifications/services/notificationsService'

vi.mock('@/shared/lib/axios', () => ({
  default: {
    get: vi.fn(),
  },
}))

const mockedGet = vi.mocked(axiosInstance.get)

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
