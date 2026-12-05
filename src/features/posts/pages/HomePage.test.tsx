import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import HomePage from '@/features/posts/pages/HomePage'
import { useGetPosts } from '@/features/posts/hooks/useGetPosts'

vi.mock('@/features/posts/hooks/useGetPosts', () => ({
  useGetPosts: vi.fn(),
}))

const mockedUseGetPosts = vi.mocked(useGetPosts)

const createMockResult = (overrides = {}) => ({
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
  isRefetching: false,
  refetch: vi.fn(),
  fetchNextPage: vi.fn(),
  hasNextPage: false,
  isFetchingNextPage: false,
  ...overrides,
})

const testPost = {
  _id: 'post-1',
  id: 'post-1',
  body: 'My first test post',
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

describe('HomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows skeletons while posts are loading', () => {
    mockedUseGetPosts.mockReturnValue({
      ...createMockResult({
        data: undefined,
        isPending: true,
      }),
    } as unknown as ReturnType<typeof useGetPosts>)

    render(<HomePage />)

    expect(
      screen.getByRole('region', { name: 'Loading posts' }),
    ).toBeInTheDocument()

    expect(
      screen.getAllByRole('article', { name: 'Loading post' }),
    ).toHaveLength(3)
  })

  it('shows an error message and retry button when loading posts fails', () => {
    const refetchMock = vi.fn()

    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: undefined,
        isError: true,
        refetch: refetchMock,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    render(<HomePage />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong while loading posts.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(refetchMock).toHaveBeenCalledTimes(1)
  })

  it('shows an empty message when there are no posts', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult() as unknown as ReturnType<typeof useGetPosts>,
    )

    render(<HomePage />)

    expect(screen.getByText('No posts yet.')).toBeInTheDocument()
  })

  it('renders posts when posts are loaded successfully', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult({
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

    render(<HomePage />)

    expect(screen.getByText('My first test post')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('5 Likes')).toBeInTheDocument()
    expect(screen.getByText('2 Comments')).toBeInTheDocument()
  })

  it('switches to the Following feed when its tab is clicked', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult() as unknown as ReturnType<typeof useGetPosts>,
    )

    render(<HomePage />)

    fireEvent.click(screen.getByRole('tab', { name: 'Following' }))

    expect(mockedUseGetPosts).toHaveBeenLastCalledWith({
      source: 'following',
    })
  })

  it('shows the Following empty message when there are no followed posts', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult() as unknown as ReturnType<typeof useGetPosts>,
    )

    render(<HomePage />)

    fireEvent.click(screen.getByRole('tab', { name: 'Following' }))

    expect(
      screen.getByText("You're not following anyone yet."),
    ).toBeInTheDocument()
  })

  it('enables the image filter only in the Following feed', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult() as unknown as ReturnType<typeof useGetPosts>,
    )

    render(<HomePage />)

    fireEvent.click(screen.getByRole('tab', { name: 'Following' }))

    fireEvent.click(screen.getByRole('checkbox', { name: 'Posts with images' }))

    expect(mockedUseGetPosts).toHaveBeenLastCalledWith({
      source: 'following',
      hasImage: true,
    })
  })

  it('keeps posts visible while refreshing', () => {
    const refetchMock = vi.fn()

    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
          ],
        },
        isRefetching: true,
        refetch: refetchMock,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    render(<HomePage />)

    expect(screen.getByText('My first test post')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Refreshing...' })).toBeDisabled()
  })

  it('fetches and appends the next page when Load More is clicked', () => {
    const fetchNextPageMock = vi.fn()

    const secondPost = {
      ...testPost,
      _id: 'post-2',
      id: 'post-2',
      body: 'My second test post',
    }

    mockedUseGetPosts.mockReturnValue(
      createMockResult({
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

    const { rerender } = render(<HomePage />)

    fireEvent.click(screen.getByRole('button', { name: 'Load More' }))

    expect(fetchNextPageMock).toHaveBeenCalledTimes(1)

    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
            {
              data: {
                posts: [secondPost],
              },
            },
          ],
        },
        hasNextPage: false,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    rerender(<HomePage />)

    expect(screen.getByText('My first test post')).toBeInTheDocument()
    expect(screen.getByText('My second test post')).toBeInTheDocument()
  })
})
