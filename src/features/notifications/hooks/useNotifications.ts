import { useInfiniteQuery } from '@tanstack/react-query'

import { notificationsQueryKeys } from '@/features/notifications/queryKeys'
import { getNotifications } from '@/features/notifications/services/notificationsService'

const NOTIFICATIONS_PAGE_SIZE = 10

export function useNotifications(enabled = true) {
  return useInfiniteQuery({
    queryKey: notificationsQueryKeys.list(false),

    queryFn: ({ pageParam }) =>
      getNotifications({
        page: pageParam,
        limit: NOTIFICATIONS_PAGE_SIZE,
      }),

    initialPageParam: 1,

    getNextPageParam: (lastPage) =>
      lastPage.meta.pagination.nextPage ?? undefined,

    enabled,
  })
}
