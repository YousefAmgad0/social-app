import { Link } from 'react-router-dom'

import type { Notification } from '@/features/notifications/types/notification.types'
import { useMarkNotificationAsRead } from '@/features/notifications/hooks/useMarkNotificationAsRead'

interface NotificationItemProps {
  notification: Notification
  onNavigate?: () => void
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

function getNotificationMessage(type: string): string {
  switch (type) {
    case 'like_post':
      return 'liked your post'

    default:
      return 'interacted with your content'
  }
}

function formatNotificationDate(date: string): string {
  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Unknown date'
  }

  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsedDate)
}

function NotificationItem({ notification, onNavigate }: NotificationItemProps) {
  const markAsReadMutation = useMarkNotificationAsRead()

  const destination =
    notification.entityType === 'post'
      ? `/posts/${notification.entityId}`
      : `/users/${notification.actor._id}`

  function handleNavigate() {
    if (!notification.isRead) {
      markAsReadMutation.mutate(notification._id)
    }

    onNavigate?.()
  }

  return (
    <article
      className={`relative border-b border-slate-100 p-4 last:border-b-0 dark:border-slate-700 ${
        notification.isRead
          ? 'bg-white dark:bg-slate-800'
          : 'bg-indigo-50/60 dark:bg-indigo-950/20'
      }`}
    >
      <div className="flex items-start gap-3">
        <Link
          to={`/users/${notification.actor._id}`}
          onClick={handleNavigate}
          aria-label={`View ${notification.actor.name}'s profile`}
          className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {notification.actor.photo ? (
            <img
              src={notification.actor.photo}
              alt=""
              loading="lazy"
              className="size-11 rounded-full object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-11 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200"
            >
              {getInitials(notification.actor.name)}
            </span>
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <Link
            to={destination}
            onClick={handleNavigate}
            className="block rounded-sm text-sm leading-6 text-slate-700 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-200"
          >
            <span className="font-semibold text-slate-900 dark:text-white">
              {notification.actor.name}
            </span>{' '}
            {getNotificationMessage(notification.type)}
          </Link>

          <time
            dateTime={notification.createdAt}
            className="mt-1 block text-xs text-slate-500 dark:text-slate-400"
          >
            {formatNotificationDate(notification.createdAt)}
          </time>

          {!notification.isRead && (
            <span
              aria-label="Unread notification"
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-300"
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-indigo-600"
              />
              Unread
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

export default NotificationItem
