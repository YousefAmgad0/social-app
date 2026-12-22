export interface NotificationUser {
  _id: string
  name: string
  photo: string
}

export interface NotificationEntity {
  _id: string
  id: string
  image?: string
  body?: string
  user: string
  commentsCount: number
  topComment: unknown
  sharesCount: number
  likesCount: number
  isShare: boolean
}

export interface Notification {
  _id: string
  recipient: NotificationUser
  actor: NotificationUser
  type: string
  entityType: string
  entityId: string
  isRead: boolean
  readAt?: string
  createdAt: string
  entity: NotificationEntity
}

export interface NotificationsPagination {
  currentPage: number
  limit: number
  total: number
  numberOfPages: number
  nextPage?: number | null
}

export interface NotificationsResponse {
  success: boolean
  message: string
  data: {
    notifications: Notification[]
  }
  meta: {
    feedMode: string
    pagination: NotificationsPagination
  }
}

export interface UnreadCountResponse {
  success: boolean
  message: string
  data: {
    unreadCount: number
  }
}

export interface MarkNotificationAsReadResponse {
  success: boolean
  message: string
  data: {
    notification: Notification
  }
}

export interface MarkAllNotificationsAsReadResponse {
  success: boolean
  message: string
  data: {
    modifiedCount: number
  }
}
