import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import NotificationItem from '@/features/notifications/components/NotificationItem'
import { useMarkNotificationAsRead } from '@/features/notifications/hooks/useMarkNotificationAsRead'
import type { Notification } from '@/features/notifications/types/notification.types'

vi.mock('@/features/notifications/hooks/useMarkNotificationAsRead', () => ({
  useMarkNotificationAsRead: vi.fn(),
}))

const mockedUseMarkNotificationAsRead = vi.mocked(useMarkNotificationAsRead)

const mutateMock = vi.fn()

function createNotification(
  overrides: Partial<Notification> = {},
): Notification {
  return {
    _id: 'notification-1',
    recipient: {
      _id: 'user-1',
      name: 'Yousef',
      photo: 'recipient-photo.jpg',
    },
    actor: {
      _id: 'user-2',
      name: 'Ahmed Mohamed',
      photo: 'actor-photo.jpg',
    },
    type: 'like_post',
    entityType: 'post',
    entityId: 'post-1',
    isRead: false,
    createdAt: '2026-12-19T19:35:28.641Z',
    entity: {
      _id: 'post-1',
      id: 'user-1',
      user: 'user-1',
      commentsCount: 0,
      topComment: null,
      sharesCount: 0,
      likesCount: 0,
      isShare: false,
    },
    ...overrides,
  }
}

function renderNotification(notification: Notification) {
  return render(
    <MemoryRouter>
      <NotificationItem notification={notification} />
    </MemoryRouter>,
  )
}

describe('NotificationItem', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mockedUseMarkNotificationAsRead.mockReturnValue({
      mutate: mutateMock,
      isPending: false,
    } as unknown as ReturnType<typeof useMarkNotificationAsRead>)
  })

  it('renders the actor and notification message', () => {
    renderNotification(createNotification())

    expect(screen.getByText('Ahmed Mohamed')).toBeInTheDocument()
    expect(screen.getByText('liked your post')).toBeInTheDocument()
  })

  it('links the notification to its post', () => {
    renderNotification(createNotification())

    expect(
      screen.getByRole('link', {
        name: /Ahmed Mohamed liked your post/i,
      }),
    ).toHaveAttribute('href', '/posts/post-1')
  })

  it('links the actor to their profile', () => {
    renderNotification(createNotification())

    expect(
      screen.getByRole('link', {
        name: "View Ahmed Mohamed's profile",
      }),
    ).toHaveAttribute('href', '/users/user-2')
  })

  it('shows an unread indicator', () => {
    renderNotification(createNotification())

    expect(screen.getByText('Unread')).toBeInTheDocument()
  })

  it('does not show an unread indicator for a read notification', () => {
    renderNotification(createNotification({ isRead: true }))

    expect(screen.queryByText('Unread')).not.toBeInTheDocument()
  })

  it('shows actor initials when the photo is missing', () => {
    renderNotification(
      createNotification({
        actor: {
          _id: 'user-2',
          name: 'Ahmed Mohamed',
          photo: '',
        },
      }),
    )

    expect(screen.getByText('AM')).toBeInTheDocument()
  })

  it('marks an unread notification as read when its link is clicked', () => {
    renderNotification(createNotification())

    fireEvent.click(
      screen.getByRole('link', {
        name: /Ahmed Mohamed liked your post/i,
      }),
    )

    expect(mutateMock).toHaveBeenCalledWith('notification-1')
  })

  it('does not mark an already-read notification as read again', () => {
    renderNotification(createNotification({ isRead: true }))

    act(() => {
      fireEvent.click(
        screen.getByRole('link', {
          name: /Ahmed Mohamed liked your post/i,
        }),
      )
    })

    expect(mutateMock).not.toHaveBeenCalled()
  })

  it('uses the actor profile as the fallback destination for other entity types', () => {
    renderNotification(
      createNotification({
        entityType: 'unknown',
      }),
    )

    expect(
      screen.getByRole('link', {
        name: /Ahmed Mohamed liked your post/i,
      }),
    ).toHaveAttribute('href', '/users/user-2')
  })

  it('marks an unread notification as read when the actor profile link is clicked', () => {
    renderNotification(createNotification())

    fireEvent.click(
      screen.getByRole('link', {
        name: "View Ahmed Mohamed's profile",
      }),
    )

    expect(mutateMock).toHaveBeenCalledWith('notification-1')
  })
})
