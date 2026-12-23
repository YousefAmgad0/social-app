import { useMemo } from 'react'

import NotificationItem from '@/features/notifications/components/NotificationItem'
import { useMarkAllNotificationsAsRead } from '@/features/notifications/hooks/useMarkAllNotificationsAsRead'
import { useNotifications } from '@/features/notifications/hooks/useNotifications'
import { useUnreadCount } from '@/features/notifications/hooks/useUnreadCount'
import useDocumentTitle from '@/shared/hooks/useDocumentTitle'

function NotificationsPage() {
  useDocumentTitle('Notifications')

  const {
    data,
    isPending,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useNotifications()

  const {
    data: unreadCountData,
    isPending: isUnreadCountPending,
    isError: isUnreadCountError,
    refetch: refetchUnreadCount,
  } = useUnreadCount()
  const markAllMutation = useMarkAllNotificationsAsRead()

  const notifications = useMemo(
    () => data?.pages.flatMap((page) => page.data.notifications) ?? [],
    [data],
  )

  const unreadCount = unreadCountData?.data.unreadCount

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Stay up to date with your latest activity.
          </p>
        </div>

        <button
          type="button"
          onClick={() => markAllMutation.mutate()}
          disabled={
            isUnreadCountPending ||
            unreadCount === 0 ||
            markAllMutation.isPending
          }
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {markAllMutation.isPending
            ? 'Marking as read...'
            : 'Mark All as Read'}
        </button>
      </div>

      {isUnreadCountError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm dark:border-red-900 dark:bg-red-950/30"
        >
          <p className="text-red-700 dark:text-red-300">
            Unable to load the unread notification count.
          </p>

          <button
            type="button"
            onClick={() => void refetchUnreadCount()}
            className="mt-2 font-medium text-indigo-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-400"
          >
            Retry
          </button>
        </div>
      )}

      {isPending ? (
        <p role="status" className="py-10 text-center text-slate-500">
          Loading notifications...
        </p>
      ) : isError && !data ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/30"
        >
          <p className="font-medium text-red-700 dark:text-red-300">
            Something went wrong while loading notifications.
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Try again
          </button>
        </div>
      ) : notifications.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
          You don't have any notifications yet.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
          {notifications.map((notification) => (
            <NotificationItem
              key={notification._id}
              notification={notification}
            />
          ))}
        </div>
      )}

      {isFetchNextPageError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-center dark:border-red-900 dark:bg-red-950/30"
        >
          <p className="text-sm font-medium text-red-700 dark:text-red-300">
            Failed to load more notifications.
          </p>

          <button
            type="button"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="mt-3 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Try again
          </button>
        </div>
      )}

      {hasNextPage && !isFetchNextPageError && (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {isFetchingNextPage ? 'Loading...' : 'Load More'}
          </button>

          <p aria-live="polite" className="text-sm text-slate-500">
            {isFetchingNextPage ? 'Loading more notifications...' : ''}
          </p>
        </div>
      )}
    </section>
  )
}

export default NotificationsPage
