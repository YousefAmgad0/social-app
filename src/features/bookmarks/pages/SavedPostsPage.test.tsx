import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import SavedPostsPage from '@/features/bookmarks/pages/SavedPostsPage'
import { authQueryKeys } from '@/features/auth/queryKeys'
import type { AuthUser } from '@/features/auth/types/auth.types'
import { useGetBookmarks } from '@/features/posts/hooks/useGetBookmarks'

vi.mock('@/features/posts/hooks/useGetBookmarks', () => ({
  useGetBookmarks: vi.fn(),
}))

vi.mock('@/features/posts/components/PostCardSkeleton', () => ({
  default: () => <div data-testid="post-skeleton" />,
}))

vi.mock('@/features/posts/components/PostList', () => ({
  default: ({
    posts,
    currentUserId,
  }: {
    posts: { id: string; body?: string }[]
    currentUserId?: string
  }) => (
    <div data-testid="post-list">
      <p data-testid="current-user-id">{currentUserId}</p>
      {posts.map((post) => (
        <p key={post.id}>{post.body}</p>
      ))}
    </div>
  ),
}))

const mockedUseGetBookmarks = vi.mocked(useGetBookmarks)

const mockRefetch = vi.fn()
const mockFetchNextPage = vi.fn()

const savedPost = {
  id: 'post-1',
  body: 'My saved post',
}

const mockData = {
  pages: [
    {
      data: {
        bookmarks: [savedPost],
      },
    },
  ],
  pageParams: [1],
}

function renderSavedPostsPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  queryClient.setQueryData(authQueryKeys.session(), {
    _id: 'user-1',
  } as AuthUser)

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )

  return {
    ...render(<SavedPostsPage />, { wrapper }),
    queryClient,
  }
}

describe('SavedPostsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mockedUseGetBookmarks.mockReturnValue({
      data: mockData,
      isPending: false,
      isError: false,
      isRefetching: false,
      isFetchNextPageError: false,
      refetch: mockRefetch,
      fetchNextPage: mockFetchNextPage,
      hasNextPage: false,
      isFetchingNextPage: false,
    } as unknown as ReturnType<typeof useGetBookmarks>)
  })

  it('shows skeletons while loading saved posts', () => {
    mockedUseGetBookmarks.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
    } as unknown as ReturnType<typeof useGetBookmarks>)

    renderSavedPostsPage()

    expect(
      screen.getByRole('region', {
        name: 'Loading saved posts',
      }),
    ).toBeInTheDocument()

    expect(screen.getAllByTestId('post-skeleton')).toHaveLength(3)
  })

  it('shows an error message and retries loading', () => {
    mockedUseGetBookmarks.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      refetch: mockRefetch,
    } as unknown as ReturnType<typeof useGetBookmarks>)

    renderSavedPostsPage()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong while loading saved posts.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(mockRefetch).toHaveBeenCalledOnce()
  })

  it('shows an empty state when there are no saved posts', () => {
    mockedUseGetBookmarks.mockReturnValue({
      data: {
        pages: [
          {
            data: {
              bookmarks: [],
            },
          },
        ],
      },
      isPending: false,
      isError: false,
      isRefetching: false,
      isFetchNextPageError: false,
      refetch: mockRefetch,
      hasNextPage: false,
    } as unknown as ReturnType<typeof useGetBookmarks>)

    renderSavedPostsPage()

    expect(screen.getByText('No saved posts yet')).toBeInTheDocument()
    expect(
      screen.getByText('Posts you save will appear here.'),
    ).toBeInTheDocument()
    expect(screen.queryByTestId('post-list')).not.toBeInTheDocument()
  })

  it('renders saved posts and passes the current user ID', () => {
    renderSavedPostsPage()

    expect(screen.getByTestId('post-list')).toBeInTheDocument()
    expect(screen.getByText('My saved post')).toBeInTheDocument()
    expect(screen.getByTestId('current-user-id')).toHaveTextContent('user-1')
  })

  it('loads the next page when Load More is clicked', () => {
    mockedUseGetBookmarks.mockReturnValue({
      data: mockData,
      isPending: false,
      isError: false,
      isRefetching: false,
      isFetchNextPageError: false,
      refetch: mockRefetch,
      fetchNextPage: mockFetchNextPage,
      hasNextPage: true,
      isFetchingNextPage: false,
    } as unknown as ReturnType<typeof useGetBookmarks>)

    renderSavedPostsPage()

    fireEvent.click(screen.getByRole('button', { name: 'Load More' }))

    expect(mockFetchNextPage).toHaveBeenCalledOnce()
  })

  it('shows a loading state while fetching the next page', () => {
    mockedUseGetBookmarks.mockReturnValue({
      data: mockData,
      isPending: false,
      isError: false,
      isRefetching: false,
      isFetchNextPageError: false,
      refetch: mockRefetch,
      fetchNextPage: mockFetchNextPage,
      hasNextPage: true,
      isFetchingNextPage: true,
    } as unknown as ReturnType<typeof useGetBookmarks>)

    renderSavedPostsPage()

    expect(screen.getByRole('button', { name: 'Loading...' })).toBeDisabled()
    expect(screen.getByText('Loading more posts...')).toBeInTheDocument()
  })

  it('shows an error when loading the next page fails', () => {
    mockedUseGetBookmarks.mockReturnValue({
      data: mockData,
      isPending: false,
      isError: false,
      isRefetching: false,
      isFetchNextPageError: true,
      refetch: mockRefetch,
      fetchNextPage: mockFetchNextPage,
      hasNextPage: true,
      isFetchingNextPage: false,
    } as unknown as ReturnType<typeof useGetBookmarks>)

    renderSavedPostsPage()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Failed to load more saved posts.',
    )
    expect(
      screen.queryByRole('button', { name: 'Load More' }),
    ).not.toBeInTheDocument()
  })

  it('keeps saved posts visible when loading the next page fails', () => {
    mockedUseGetBookmarks.mockReturnValue({
      data: mockData,
      isPending: false,
      isError: false,
      isRefetching: false,
      isFetchNextPageError: true,
      refetch: mockRefetch,
      fetchNextPage: mockFetchNextPage,
      hasNextPage: true,
      isFetchingNextPage: false,
    } as unknown as ReturnType<typeof useGetBookmarks>)

    renderSavedPostsPage()

    expect(screen.getByText('My saved post')).toBeInTheDocument()
    expect(screen.getByTestId('post-list')).toBeInTheDocument()
  })

  it('retries loading the next page when clicking Try again', () => {
    mockedUseGetBookmarks.mockReturnValue({
      data: mockData,
      isPending: false,
      isError: false,
      isRefetching: false,
      isFetchNextPageError: true,
      refetch: mockRefetch,
      fetchNextPage: mockFetchNextPage,
      hasNextPage: true,
      isFetchingNextPage: false,
    } as unknown as ReturnType<typeof useGetBookmarks>)

    renderSavedPostsPage()

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(mockFetchNextPage).toHaveBeenCalledOnce()
  })

  it('refreshes saved posts when Refresh is clicked', () => {
    renderSavedPostsPage()

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))

    expect(mockRefetch).toHaveBeenCalledOnce()
  })

  it('disables the Refresh button while refreshing', () => {
    mockedUseGetBookmarks.mockReturnValue({
      data: mockData,
      isPending: false,
      isError: false,
      isRefetching: true,
      isFetchNextPageError: false,
      refetch: mockRefetch,
      hasNextPage: false,
    } as unknown as ReturnType<typeof useGetBookmarks>)

    renderSavedPostsPage()

    expect(screen.getByRole('button', { name: 'Refreshing...' })).toBeDisabled()
  })
})
