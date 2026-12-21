import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useNotifications } from '@/features/notifications/hooks/useNotifications'
import { getNotifications } from '@/features/notifications/services/notificationsService'

vi.mock('@/features/notifications/services/notificationsService', () => ({
  getNotifications: vi.fn(),
}))

const mockedGetNotifications = vi.mocked(getNotifications)

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })
}

function createNotificationsResponse(
  currentPage: number,
  nextPage: number | null,
) {
  return {
    success: true,
    message: 'success',
    data: {
      notifications: [],
    },
    meta: {
      feedMode: 'page',
      pagination: {
        currentPage,
        limit: 10,
        total: 45,
        numberOfPages: 5,
        nextPage,
      },
    },
  }
}

describe('useNotifications', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches the first page of notifications', async () => {
    const queryClient = createQueryClient()

    mockedGetNotifications.mockResolvedValue(createNotificationsResponse(1, 2))

    const { result } = renderHook(() => useNotifications(), {
      wrapper: createWrapper(queryClient),
    })

    await waitFor(() => {
      expect(mockedGetNotifications).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
      })

      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data?.pages).toHaveLength(1)

    queryClient.clear()
  })

  it('fetches the next page when more pages are available', async () => {
    const queryClient = createQueryClient()

    mockedGetNotifications.mockImplementation(async ({ page }) =>
      createNotificationsResponse(page, page < 3 ? page + 1 : null),
    )

    const { result } = renderHook(() => useNotifications(), {
      wrapper: createWrapper(queryClient),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
      expect(result.current.hasNextPage).toBe(true)
    })

    let fetchedPagesCount = 0

    await act(async () => {
      const response = await result.current.fetchNextPage()
      fetchedPagesCount = response.data?.pages.length ?? 0
    })

    expect(fetchedPagesCount).toBe(2)

    expect(mockedGetNotifications).toHaveBeenNthCalledWith(1, {
      page: 1,
      limit: 10,
    })

    expect(mockedGetNotifications).toHaveBeenNthCalledWith(2, {
      page: 2,
      limit: 10,
    })

    queryClient.clear()
  })

  it('does not expose another page when nextPage is null', async () => {
    const queryClient = createQueryClient()

    mockedGetNotifications.mockResolvedValue(
      createNotificationsResponse(5, null),
    )

    const { result } = renderHook(() => useNotifications(), {
      wrapper: createWrapper(queryClient),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.hasNextPage).toBe(false)
    expect(mockedGetNotifications).toHaveBeenCalledTimes(1)

    queryClient.clear()
  })
})
