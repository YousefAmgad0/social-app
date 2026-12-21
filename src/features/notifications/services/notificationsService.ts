import axiosInstance from '@/shared/lib/axios'

import type {
  NotificationsResponse,
  UnreadCountResponse,
} from '@/features/notifications/types/notification.types'

interface GetNotificationsParams {
  page: number
  limit: number
}

export async function getNotifications({
  page,
  limit,
}: GetNotificationsParams): Promise<NotificationsResponse> {
  const { data } = await axiosInstance.get<NotificationsResponse>(
    '/notifications',
    {
      params: {
        unread: false,
        page,
        limit,
      },
    },
  )

  return data
}

export async function getUnreadCount(): Promise<UnreadCountResponse> {
  const { data } = await axiosInstance.get<UnreadCountResponse>(
    '/notifications/unread-count',
  )

  return data
}
