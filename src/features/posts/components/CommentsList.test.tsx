import { fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import CommentsList from '@/features/posts/components/CommentsList'
import { useGetPostComments } from '@/features/posts/hooks/useGetPostComments'
import type { PostComment } from '@/features/posts/types/post.types'

vi.mock('@/features/posts/hooks/useGetPostComments', () => ({
  useGetPostComments: vi.fn(),
}))

const mockedUseGetPostComments = vi.mocked(useGetPostComments)

const testComment = {
  _id: 'comment-1',
  content: 'This is my first comment',
  commentCreator: {
    _id: 'user-1',
    name: 'John Doe',
    username: 'johndoe',
    photo: 'https://example.com/profile.jpg',
  },
  post: 'post-1',
  parentComment: null,
  likes: [],
  createdAt: '2026-12-05T12:40:30.778Z',
  repliesCount: 0,
  image: undefined,
} satisfies PostComment

const refetchMock = vi.fn()
const fetchNextPageMock = vi.fn()

function createMockResult(overrides = {}) {
  return {
    data: undefined,
    isPending: false,
    isError: false,
    refetch: refetchMock,
    hasNextPage: false,
    isFetchingNextPage: false,
    isFetchNextPageError: false,
    fetchNextPage: fetchNextPageMock,
    ...overrides,
  }
}

function renderCommentsList() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return render(
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>
        <CommentsList postId="post-1" />
      </QueryClientProvider>
    </MemoryRouter>,
  )
}

describe('CommentsList', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mockedUseGetPostComments.mockReturnValue(
      createMockResult() as unknown as ReturnType<typeof useGetPostComments>,
    )
  })

  it('shows a loading state while comments are loading', () => {
    mockedUseGetPostComments.mockReturnValue(
      createMockResult({
        isPending: true,
      }) as unknown as ReturnType<typeof useGetPostComments>,
    )

    renderCommentsList()

    expect(screen.getByLabelText('Loading comments')).toBeInTheDocument()
  })

  it('shows an empty state when there are no comments', () => {
    mockedUseGetPostComments.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                comments: [],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useGetPostComments>,
    )

    renderCommentsList()

    expect(
      screen.getByText('No comments yet. Be the first to comment.'),
    ).toBeInTheDocument()
  })

  it('renders the comments returned by the query', () => {
    mockedUseGetPostComments.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                comments: [testComment],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useGetPostComments>,
    )

    renderCommentsList()

    expect(screen.getByText('This is my first comment')).toBeInTheDocument()

    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('shows an error message and retries when loading fails', () => {
    mockedUseGetPostComments.mockReturnValue(
      createMockResult({
        isError: true,
      }) as unknown as ReturnType<typeof useGetPostComments>,
    )

    renderCommentsList()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Failed to load comments. Please try again.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(refetchMock).toHaveBeenCalledTimes(1)
  })

  it('loads the next page when clicking Load more', () => {
    mockedUseGetPostComments.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                comments: [testComment],
              },
            },
          ],
        },
        hasNextPage: true,
      }) as unknown as ReturnType<typeof useGetPostComments>,
    )

    renderCommentsList()

    fireEvent.click(screen.getByRole('button', { name: 'Load more comments' }))

    expect(fetchNextPageMock).toHaveBeenCalledTimes(1)
  })

  it('disables Load more while fetching the next page', () => {
    mockedUseGetPostComments.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                comments: [testComment],
              },
            },
          ],
        },
        hasNextPage: true,
        isFetchingNextPage: true,
      }) as unknown as ReturnType<typeof useGetPostComments>,
    )

    renderCommentsList()

    expect(screen.getByRole('button', { name: 'Loading...' })).toBeDisabled()
  })

  it('shows an error when loading the next page fails', () => {
    mockedUseGetPostComments.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                comments: [testComment],
              },
            },
          ],
        },
        hasNextPage: true,
        isFetchNextPageError: true,
      }) as unknown as ReturnType<typeof useGetPostComments>,
    )

    renderCommentsList()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Failed to load more comments.',
    )
  })

  it('keeps existing comments visible when loading the next page fails', () => {
    mockedUseGetPostComments.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                comments: [testComment],
              },
            },
          ],
        },
        hasNextPage: true,
        isFetchNextPageError: true,
      }) as unknown as ReturnType<typeof useGetPostComments>,
    )

    renderCommentsList()

    expect(screen.getByText('This is my first comment')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('retries loading the next page when clicking Try again', () => {
    mockedUseGetPostComments.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                comments: [testComment],
              },
            },
          ],
        },
        hasNextPage: true,
        isFetchNextPageError: true,
      }) as unknown as ReturnType<typeof useGetPostComments>,
    )

    renderCommentsList()

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(fetchNextPageMock).toHaveBeenCalledTimes(1)
  })
})
