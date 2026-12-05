import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import HomePage from '@/features/posts/pages/HomePage'
import { useGetPosts } from '@/features/posts/hooks/useGetPosts'

vi.mock('@/features/posts/hooks/useGetPosts', () => ({
  useGetPosts: vi.fn(),
}))

const mockedUseGetPosts = vi.mocked(useGetPosts)

describe('HomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })
  it('shows skeletons while posts are loading', () => {
    mockedUseGetPosts.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      refetch: vi.fn(),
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

    mockedUseGetPosts.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      refetch: refetchMock,
    } as unknown as ReturnType<typeof useGetPosts>)

    render(<HomePage />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong while loading posts.',
    )

    screen.getByRole('button', { name: 'Try again' }).click()

    expect(refetchMock).toHaveBeenCalledTimes(1)
  })
  it('shows an empty message when there are no posts', () => {
    mockedUseGetPosts.mockReturnValue({
      data: {
        success: true,
        message: 'success',
        data: {
          posts: [],
        },
        meta: {
          pagination: {
            currentPage: 1,
            numberOfPages: 0,
            limit: 40,
            nextPage: null,
            total: 0,
          },
        },
      },
      isPending: false,
      isError: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetPosts>)

    render(<HomePage />)

    expect(screen.getByText('No posts yet.')).toBeInTheDocument()
  })
  it('renders posts when posts are loaded successfully', () => {
    mockedUseGetPosts.mockReturnValue({
      data: {
        success: true,
        message: 'success',
        data: {
          posts: [
            {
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
            },
          ],
        },
        meta: {
          pagination: {
            currentPage: 1,
            numberOfPages: 1,
            limit: 40,
            nextPage: null,
            total: 1,
          },
        },
      },
      isPending: false,
      isError: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetPosts>)

    render(<HomePage />)

    expect(screen.getByText('My first test post')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('5 Likes')).toBeInTheDocument()
    expect(screen.getByText('2 Comments')).toBeInTheDocument()
  })
})
