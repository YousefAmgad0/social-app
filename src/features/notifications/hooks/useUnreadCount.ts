import { useQuery } from '@tanstack/react-query'

import { useAppSelector } from '@/app/store/hooks'
import { notificationsQueryKeys } from '@/features/notifications/queryKeys'
import { getUnreadCount } from '@/features/notifications/services/notificationsService'

const UNREAD_COUNT_POLLING_INTERVAL = 30_000

export function useUnreadCount() {
  const authStatus = useAppSelector((state) => state.auth.status)

  return useQuery({
    queryKey: notificationsQueryKeys.unreadCount(),

    queryFn: getUnreadCount,

    enabled: authStatus === 'authenticated',

    refetchInterval: UNREAD_COUNT_POLLING_INTERVAL,

    refetchIntervalInBackground: false,
  })
}
