import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import NotificationsPage from '@/features/notifications/pages/NotificationsPage'
import { useNotifications } from '@/features/notifications/hooks/useNotifications'
import { useUnreadCount } from '@/features/notifications/hooks/useUnreadCount'
import { useMarkAllNotificationsAsRead } from '@/features/notifications/hooks/useMarkAllNotificationsAsRead'
import { useMarkNotificationAsRead } from '@/features/notifications/hooks/useMarkNotificationAsRead'

import type { Notification } from '@/features/notifications/types/notification.types'

vi.mock('@/features/notifications/hooks/useNotifications', () => ({
  useNotifications: vi.fn(),
}))

vi.mock('@/features/notifications/hooks/useUnreadCount', () => ({
  useUnreadCount: vi.fn(),
}))

vi.mock('@/features/notifications/hooks/useMarkAllNotificationsAsRead', () => ({
  useMarkAllNotificationsAsRead: vi.fn(),
}))

vi.mock('@/features/notifications/hooks/useMarkNotificationAsRead', () => ({
  useMarkNotificationAsRead: vi.fn(),
}))

const refetchUnreadCountMock = vi.fn()

const mockedUseNotifications = vi.mocked(useNotifications)
const mockedUseUnreadCount = vi.mocked(useUnreadCount)
const mockedUseMarkAllNotificationsAsRead = vi.mocked(
  useMarkAllNotificationsAsRead,
)
const mockedUseMarkNotificationAsRead = vi.mocked(useMarkNotificationAsRead)

const markAllMutateMock = vi.fn()
const markOneMutateMock = vi.fn()
const fetchNextPageMock = vi.fn()
const refetchMock = vi.fn()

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

function createNotificationsResult(overrides = {}) {
  return {
    data: {
      pages: [
        {
          data: {
            notifications: [],
          },
        },
      ],
    },
    isPending: false,
    isError: false,
    refetch: refetchMock,
    fetchNextPage: fetchNextPageMock,
    hasNextPage: false,
    isFetchingNextPage: false,
    ...overrides,
  }
}

function renderNotificationsPage() {
  return render(
    <MemoryRouter>
      <NotificationsPage />
    </MemoryRouter>,
  )
}

describe('NotificationsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mockedUseUnreadCount.mockReturnValue({
      data: {
        data: {
          unreadCount: 2,
        },
      },
      isPending: false,
      isError: false,
      refetch: refetchUnreadCountMock,
    } as unknown as ReturnType<typeof useUnreadCount>)

    mockedUseNotifications.mockReturnValue(
      createNotificationsResult() as unknown as ReturnType<
        typeof useNotifications
      >,
    )

    mockedUseMarkAllNotificationsAsRead.mockReturnValue({
      mutate: markAllMutateMock,
      isPending: false,
    } as unknown as ReturnType<typeof useMarkAllNotificationsAsRead>)

    mockedUseMarkNotificationAsRead.mockReturnValue({
      mutate: markOneMutateMock,
      isPending: false,
    } as unknown as ReturnType<typeof useMarkNotificationAsRead>)
  })

  it('renders the Notifications heading', () => {
    renderNotificationsPage()

    expect(
      screen.getByRole('heading', {
        name: 'Notifications',
      }),
    ).toBeInTheDocument()
  })

  it('shows a loading message while notifications are loading', () => {
    mockedUseNotifications.mockReturnValue(
      createNotificationsResult({
        data: undefined,
        isPending: true,
      }) as unknown as ReturnType<typeof useNotifications>,
    )

    renderNotificationsPage()

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading notifications...',
    )
  })

  it('shows an error message and retries loading notifications', () => {
    mockedUseNotifications.mockReturnValue(
      createNotificationsResult({
        data: undefined,
        isError: true,
      }) as unknown as ReturnType<typeof useNotifications>,
    )

    renderNotificationsPage()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong while loading notifications.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(refetchMock).toHaveBeenCalledTimes(1)
  })

  it('shows an empty message when there are no notifications', () => {
    renderNotificationsPage()

    expect(
      screen.getByText("You don't have any notifications yet."),
    ).toBeInTheDocument()
  })

  it('renders notifications when they are loaded successfully', () => {
    mockedUseNotifications.mockReturnValue(
      createNotificationsResult({
        data: {
          pages: [
            {
              data: {
                notifications: [createNotification()],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useNotifications>,
    )

    renderNotificationsPage()

    expect(screen.getByText('Ahmed Mohamed')).toBeInTheDocument()
    expect(screen.getByText('liked your post')).toBeInTheDocument()
    expect(screen.getByText('Unread')).toBeInTheDocument()
  })

  it('links a notification to its related post', () => {
    mockedUseNotifications.mockReturnValue(
      createNotificationsResult({
        data: {
          pages: [
            {
              data: {
                notifications: [createNotification()],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useNotifications>,
    )

    renderNotificationsPage()

    expect(
      screen.getByRole('link', {
        name: /Ahmed Mohamed liked your post/i,
      }),
    ).toHaveAttribute('href', '/posts/post-1')
  })

  it('calls Mark All as Read when the button is clicked', () => {
    renderNotificationsPage()

    fireEvent.click(screen.getByRole('button', { name: 'Mark All as Read' }))

    expect(markAllMutateMock).toHaveBeenCalledTimes(1)
  })

  it('disables Mark All as Read when there are no unread notifications', () => {
    mockedUseUnreadCount.mockReturnValue({
      data: {
        data: {
          unreadCount: 0,
        },
      },
      isPending: false,
      isError: false,
      refetch: refetchUnreadCountMock,
    } as unknown as ReturnType<typeof useUnreadCount>)

    renderNotificationsPage()

    expect(
      screen.getByRole('button', { name: 'Mark All as Read' }),
    ).toBeDisabled()
  })

  it('disables Mark All as Read while the mutation is pending', () => {
    mockedUseMarkAllNotificationsAsRead.mockReturnValue({
      mutate: markAllMutateMock,
      isPending: true,
    } as unknown as ReturnType<typeof useMarkAllNotificationsAsRead>)

    renderNotificationsPage()

    expect(
      screen.getByRole('button', { name: 'Marking as read...' }),
    ).toBeDisabled()
  })

  it('fetches the next page when Load More is clicked', () => {
    mockedUseNotifications.mockReturnValue(
      createNotificationsResult({
        data: {
          pages: [
            {
              data: {
                notifications: [createNotification()],
              },
            },
          ],
        },
        hasNextPage: true,
      }) as unknown as ReturnType<typeof useNotifications>,
    )

    renderNotificationsPage()

    fireEvent.click(screen.getByRole('button', { name: 'Load More' }))

    expect(fetchNextPageMock).toHaveBeenCalledTimes(1)
  })

  it('shows an error and retries when loading the next page fails', () => {
    mockedUseNotifications.mockReturnValue(
      createNotificationsResult({
        data: {
          pages: [
            {
              data: {
                notifications: [createNotification()],
              },
            },
          ],
        },
        hasNextPage: true,
        isFetchNextPageError: true,
      }) as unknown as ReturnType<typeof useNotifications>,
    )

    renderNotificationsPage()

    expect(screen.getByText('Ahmed Mohamed')).toBeInTheDocument()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Failed to load more notifications.',
    )

    expect(
      screen.queryByRole('button', { name: 'Load More' }),
    ).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(fetchNextPageMock).toHaveBeenCalledTimes(1)
    expect(refetchMock).not.toHaveBeenCalled()
  })

  it('disables Load More while the next page is loading', () => {
    mockedUseNotifications.mockReturnValue(
      createNotificationsResult({
        data: {
          pages: [
            {
              data: {
                notifications: [createNotification()],
              },
            },
          ],
        },
        hasNextPage: true,
        isFetchingNextPage: true,
      }) as unknown as ReturnType<typeof useNotifications>,
    )

    renderNotificationsPage()

    expect(screen.getByRole('button', { name: 'Loading...' })).toBeDisabled()

    expect(
      screen.getByText('Loading more notifications...'),
    ).toBeInTheDocument()
  })

  it('renders notifications from all loaded pages', () => {
    mockedUseNotifications.mockReturnValue(
      createNotificationsResult({
        data: {
          pages: [
            {
              data: {
                notifications: [
                  createNotification({
                    _id: 'notification-1',
                    actor: {
                      _id: 'user-2',
                      name: 'Ahmed Mohamed',
                      photo: 'actor-photo.jpg',
                    },
                  }),
                ],
              },
            },
            {
              data: {
                notifications: [
                  createNotification({
                    _id: 'notification-2',
                    actor: {
                      _id: 'user-3',
                      name: 'Sara Ali',
                      photo: 'sara-photo.jpg',
                    },
                  }),
                ],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useNotifications>,
    )

    renderNotificationsPage()

    expect(screen.getByText('Ahmed Mohamed')).toBeInTheDocument()
    expect(screen.getByText('Sara Ali')).toBeInTheDocument()
  })

  it('keeps Mark All as Read enabled when unread count loading fails', () => {
    mockedUseUnreadCount.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      refetch: refetchUnreadCountMock,
    } as unknown as ReturnType<typeof useUnreadCount>)

    renderNotificationsPage()

    expect(
      screen.getByRole('button', { name: 'Mark All as Read' }),
    ).toBeEnabled()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Unable to load the unread notification count.',
    )
  })

  it('retries loading the unread notification count', () => {
    mockedUseUnreadCount.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      refetch: refetchUnreadCountMock,
    } as unknown as ReturnType<typeof useUnreadCount>)

    renderNotificationsPage()

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(refetchUnreadCountMock).toHaveBeenCalledTimes(1)
  })
})
