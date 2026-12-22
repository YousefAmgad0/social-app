import axiosInstance from '@/shared/lib/axios'

import type {
  MarkAllNotificationsAsReadResponse,
  MarkNotificationAsReadResponse,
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

export async function markNotificationAsRead(
  notificationId: string,
): Promise<MarkNotificationAsReadResponse> {
  const { data } = await axiosInstance.patch<MarkNotificationAsReadResponse>(
    `/notifications/${notificationId}/read`,
  )

  return data
}

export async function markAllNotificationsAsRead(): Promise<MarkAllNotificationsAsReadResponse> {
  const { data } =
    await axiosInstance.patch<MarkAllNotificationsAsReadResponse>(
      '/notifications/read-all',
    )

  return data
}
