import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { notificationsQueryKeys } from '@/features/notifications/queryKeys'
import { markAllNotificationsAsRead } from '@/features/notifications/services/notificationsService'
import { isNetworkError } from '@/shared/lib/networkError'

export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: markAllNotificationsAsRead,

    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: notificationsQueryKeys.lists(),
        }),
        queryClient.invalidateQueries({
          queryKey: notificationsQueryKeys.unreadCount(),
        }),
      ]),

    onError: (error) => {
      if (isNetworkError(error)) {
        return
      }

      toast.error('Failed to mark all notifications as read. Please try again.')
    },
  })
}
