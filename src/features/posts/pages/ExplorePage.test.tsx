import type { ReactNode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import ExplorePage from '@/features/posts/pages/ExplorePage'
import { useGetPosts } from '@/features/posts/hooks/useGetPosts'
import useFollowSuggestions from '@/features/profiles/hooks/useFollowSuggestions'
import { useFollowUser } from '@/features/profiles/hooks/useFollowUser'

vi.mock('@/features/posts/hooks/useGetPosts', () => ({
  useGetPosts: vi.fn(),
}))

vi.mock('@/features/profiles/hooks/useFollowSuggestions', () => ({
  default: vi.fn(),
}))

vi.mock('@/features/profiles/hooks/useFollowUser', () => ({
  useFollowUser: vi.fn(),
}))

const mockedUseGetPosts = vi.mocked(useGetPosts)
const mockedUseFollowSuggestions = vi.mocked(useFollowSuggestions)
const mockedUseFollowUser = vi.mocked(useFollowUser)

const createPostsResult = (overrides = {}) => ({
  data: {
    pages: [
      {
        data: {
          posts: [],
        },
      },
    ],
  },
  isPending: false,
  isError: false,
  isFetchNextPageError: false,
  refetch: vi.fn(),
  fetchNextPage: vi.fn(),
  hasNextPage: false,
  isFetchingNextPage: false,
  ...overrides,
})

const createSuggestionsResult = (overrides = {}) => ({
  data: {
    success: true,
    message: 'success',
    data: {
      suggestions: [],
    },
    meta: {
      pagination: {
        currentPage: 1,
        limit: 10,
        total: 0,
        numberOfPages: 0,
        nextPage: null,
      },
    },
  },
  isPending: false,
  isError: false,
  refetch: vi.fn(),
  ...overrides,
})

const testPost = {
  _id: 'post-1',
  id: 'post-1',
  body: 'Exploring React with TypeScript',
  privacy: 'public',
  user: {
    _id: 'user-1',
    name: 'John Doe',
    username: 'johndoe',
    photo: 'https://example.com/profile.jpg',
  },
  sharedPost: null,
  likes: [],
  createdAt: '2026-12-05T12:40:30.778Z',
  commentsCount: 2,
  topComment: null,
  sharesCount: 0,
  likesCount: 5,
  isShare: false,
  bookmarked: false,
}

const testSuggestion = {
  _id: 'suggested-user-1',
  name: 'Ahmed Ali',
  username: 'ahmedali',
  photo: 'https://example.com/ahmed.jpg',
  mutualFollowersCount: 3,
  followersCount: 20,
}

function renderExplorePage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  })

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>{children}</MemoryRouter>
      </QueryClientProvider>
    )
  }

  return render(<ExplorePage />, { wrapper: Wrapper })
}

describe('ExplorePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mockedUseGetPosts.mockReturnValue(
      createPostsResult() as unknown as ReturnType<typeof useGetPosts>,
    )

    mockedUseFollowSuggestions.mockReturnValue(
      createSuggestionsResult() as unknown as ReturnType<
        typeof useFollowSuggestions
      >,
    )

    mockedUseFollowUser.mockReturnValue({
      isPending: false,
      mutate: vi.fn(),
    } as unknown as ReturnType<typeof useFollowUser>)
  })

  it('renders the Explore heading and both sections', () => {
    renderExplorePage()

    expect(
      screen.getByRole('heading', { name: 'Explore', level: 1 }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { name: 'Suggested People' }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { name: 'Explore Posts' }),
    ).toBeInTheDocument()
  })

  it('shows a loading message while suggestions are loading', () => {
    mockedUseFollowSuggestions.mockReturnValue(
      createSuggestionsResult({
        data: undefined,
        isPending: true,
      }) as unknown as ReturnType<typeof useFollowSuggestions>,
    )

    renderExplorePage()

    expect(screen.getByText('Loading suggestions...')).toBeInTheDocument()
  })

  it('shows an error message and retries loading suggestions', () => {
    const refetchMock = vi.fn()

    mockedUseFollowSuggestions.mockReturnValue(
      createSuggestionsResult({
        data: undefined,
        isError: true,
        refetch: refetchMock,
      }) as unknown as ReturnType<typeof useFollowSuggestions>,
    )

    renderExplorePage()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong while loading suggestions.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(refetchMock).toHaveBeenCalledTimes(1)
  })

  it('shows an error when refreshing suggestions fails but keeps old suggestions', () => {
    const refetchMock = vi.fn()

    mockedUseFollowSuggestions.mockReturnValue(
      createSuggestionsResult({
        data: {
          success: true,
          message: 'success',
          data: {
            suggestions: [testSuggestion],
          },
          meta: {
            pagination: {
              currentPage: 1,
              limit: 10,
              total: 1,
              numberOfPages: 1,
              nextPage: null,
            },
          },
        },
        isError: true,
        refetch: refetchMock,
      }) as unknown as ReturnType<typeof useFollowSuggestions>,
    )

    renderExplorePage()

    expect(screen.getByText('Ahmed Ali')).toBeInTheDocument()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Unable to refresh suggestions. Showing previously loaded suggestions.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(refetchMock).toHaveBeenCalledTimes(1)
  })

  it('renders suggested users and follows the selected user', () => {
    const mutateMock = vi.fn()

    mockedUseFollowSuggestions.mockReturnValue(
      createSuggestionsResult({
        data: {
          success: true,
          message: 'success',
          data: {
            suggestions: [testSuggestion],
          },
          meta: {
            pagination: {
              currentPage: 1,
              limit: 10,
              total: 1,
              numberOfPages: 1,
              nextPage: null,
            },
          },
        },
      }) as unknown as ReturnType<typeof useFollowSuggestions>,
    )

    mockedUseFollowUser.mockReturnValue({
      isPending: false,
      mutate: mutateMock,
    } as unknown as ReturnType<typeof useFollowUser>)

    renderExplorePage()

    expect(screen.getByText('Ahmed Ali')).toBeInTheDocument()
    expect(screen.getByText('@ahmedali')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: "View Ahmed Ali's profile" }),
    ).toHaveAttribute('href', '/users/suggested-user-1')

    fireEvent.click(screen.getByRole('button', { name: 'Follow Ahmed Ali' }))

    expect(mutateMock).toHaveBeenCalledWith('suggested-user-1')
  })

  it('shows a loading message while posts are loading', () => {
    mockedUseGetPosts.mockReturnValue(
      createPostsResult({
        data: undefined,
        isPending: true,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderExplorePage()

    expect(screen.getByLabelText('Loading posts')).toBeInTheDocument()

    expect(
      screen.getAllByRole('article', { name: 'Loading post' }),
    ).toHaveLength(3)
  })

  it('shows an error message and retries loading posts', () => {
    const refetchMock = vi.fn()

    mockedUseGetPosts.mockReturnValue(
      createPostsResult({
        data: undefined,
        isError: true,
        refetch: refetchMock,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderExplorePage()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong while loading posts.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(refetchMock).toHaveBeenCalledTimes(1)
  })

  it('shows an empty message when there are no posts', () => {
    renderExplorePage()

    expect(
      screen.getByText('No posts available right now.'),
    ).toBeInTheDocument()
  })

  it('renders posts when they are loaded successfully', () => {
    mockedUseGetPosts.mockReturnValue(
      createPostsResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderExplorePage()

    expect(
      screen.getByText('Exploring React with TypeScript'),
    ).toBeInTheDocument()

    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('5 Likes')).toBeInTheDocument()
  })

  it('fetches the next page when Load More is clicked', () => {
    const fetchNextPageMock = vi.fn()

    mockedUseGetPosts.mockReturnValue(
      createPostsResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
          ],
        },
        hasNextPage: true,
        fetchNextPage: fetchNextPageMock,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderExplorePage()

    fireEvent.click(screen.getByRole('button', { name: 'Load More' }))

    expect(fetchNextPageMock).toHaveBeenCalledTimes(1)
  })

  it('disables Load More while the next page is loading', () => {
    mockedUseGetPosts.mockReturnValue(
      createPostsResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
          ],
        },
        hasNextPage: true,
        isFetchingNextPage: true,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderExplorePage()

    expect(screen.getByRole('button', { name: 'Loading...' })).toBeDisabled()
    expect(screen.getByText('Loading more posts...')).toBeInTheDocument()
  })

  it('shows an error when loading the next posts page fails', () => {
    mockedUseGetPosts.mockReturnValue(
      createPostsResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
          ],
        },
        isError: true,
        isFetchNextPageError: true,
        hasNextPage: true,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderExplorePage()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Failed to load more posts.',
    )
  })

  it('keeps previously loaded posts visible when loading the next page fails', () => {
    mockedUseGetPosts.mockReturnValue(
      createPostsResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
          ],
        },
        isError: true,
        isFetchNextPageError: true,
        hasNextPage: true,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderExplorePage()

    expect(
      screen.getByText('Exploring React with TypeScript'),
    ).toBeInTheDocument()
  })

  it('retries loading the next posts page when clicking Try again', () => {
    const fetchNextPageMock = vi.fn()

    mockedUseGetPosts.mockReturnValue(
      createPostsResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
          ],
        },
        isError: true,
        isFetchNextPageError: true,
        hasNextPage: true,
        fetchNextPage: fetchNextPageMock,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderExplorePage()

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(fetchNextPageMock).toHaveBeenCalledTimes(1)
  })

  it('does not call Follow mutation again while a follow request is pending', () => {
    const mutateMock = vi.fn()

    mockedUseFollowSuggestions.mockReturnValue(
      createSuggestionsResult({
        data: {
          success: true,
          message: 'success',
          data: {
            suggestions: [testSuggestion],
          },
          meta: {
            pagination: {
              currentPage: 1,
              limit: 10,
              total: 1,
              numberOfPages: 1,
              nextPage: null,
            },
          },
        },
      }) as unknown as ReturnType<typeof useFollowSuggestions>,
    )

    mockedUseFollowUser.mockReturnValue({
      isPending: true,
      mutate: mutateMock,
    } as unknown as ReturnType<typeof useFollowUser>)

    renderExplorePage()

    expect(
      screen.getByRole('button', { name: 'Follow Ahmed Ali' }),
    ).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: 'Follow Ahmed Ali' }))

    expect(mutateMock).not.toHaveBeenCalled()
  })
})
