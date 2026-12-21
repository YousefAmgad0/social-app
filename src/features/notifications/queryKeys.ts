export const notificationsQueryKeys = {
  all: ['notifications'] as const,

  lists: () => [...notificationsQueryKeys.all, 'list'] as const,

  list: (unread: boolean) =>
    [...notificationsQueryKeys.lists(), { unread }] as const,

  unreadCount: () => [...notificationsQueryKeys.all, 'unread-count'] as const,
}
