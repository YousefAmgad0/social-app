import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { notificationsQueryKeys } from '@/features/notifications/queryKeys'
import { markNotificationAsRead } from '@/features/notifications/services/notificationsService'

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (notificationId: string) =>
      markNotificationAsRead(notificationId),

    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: notificationsQueryKeys.lists(),
        }),
        queryClient.invalidateQueries({
          queryKey: notificationsQueryKeys.unreadCount(),
        }),
      ]),

    onError: () => {
      toast.error('Failed to mark notification as read. Please try again.')
    },
  })
}
