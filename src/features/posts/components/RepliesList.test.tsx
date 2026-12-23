import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import RepliesList from '@/features/posts/components/RepliesList'
import { useGetCommentReplies } from '@/features/posts/hooks/useGetCommentReplies'
import type { Reply } from '@/features/posts/types/post.types'

vi.mock('@/features/posts/hooks/useGetCommentReplies', () => ({
  useGetCommentReplies: vi.fn(),
}))

vi.mock('@/features/posts/components/ReplyCard', () => ({
  default: ({ reply }: { reply: Reply }) => <article>{reply.content}</article>,
}))

vi.mock('@/features/posts/components/AddReplyForm', () => ({
  default: ({ postId, commentId }: { postId: string; commentId: string }) => (
    <form data-testid="add-reply-form">
      {postId} / {commentId}
    </form>
  ),
}))

const mockedUseGetCommentReplies = vi.mocked(useGetCommentReplies)

const testReply = {
  _id: 'reply-1',
  id: 'reply-1',
  content: 'This is a test reply',
  commentCreator: {
    _id: 'user-1',
    name: 'John Doe',
    username: 'johndoe',
    photo: '',
  },
  post: 'post-1',
  parentComment: 'comment-1',
  likes: [],
  createdAt: '2026-12-16T12:00:00.000Z',
  likesCount: 0,
  isReply: true,
} satisfies Reply

describe('RepliesList', () => {
  const refetchMock = vi.fn()
  const fetchNextPageMock = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()

    mockedUseGetCommentReplies.mockReturnValue({
      data: undefined,
      isPending: false,
      isLoadingError: false,
      isFetchNextPageError: false,
      refetch: refetchMock,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
    } as unknown as ReturnType<typeof useGetCommentReplies>)
  })

  it('shows the loading state', () => {
    mockedUseGetCommentReplies.mockReturnValue({
      data: undefined,
      isPending: true,
      isLoadingError: false,
      isFetchNextPageError: false,
      refetch: refetchMock,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
    } as unknown as ReturnType<typeof useGetCommentReplies>)

    render(<RepliesList postId="post-1" commentId="comment-1" />)

    expect(screen.getByLabelText('Loading replies')).toBeInTheDocument()
  })

  it('shows an error message and retries loading replies', () => {
    mockedUseGetCommentReplies.mockReturnValue({
      data: undefined,
      isPending: false,
      isLoadingError: true,
      isFetchNextPageError: false,
      refetch: refetchMock,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
    } as unknown as ReturnType<typeof useGetCommentReplies>)

    render(<RepliesList postId="post-1" commentId="comment-1" />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Failed to load replies. Please try again.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(refetchMock).toHaveBeenCalledOnce()
  })

  it('shows the empty state when there are no replies', () => {
    mockedUseGetCommentReplies.mockReturnValue({
      data: {
        pages: [{ data: { replies: [] } }],
      },
      isPending: false,
      isLoadingError: false,
      isFetchNextPageError: false,
      refetch: refetchMock,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
    } as unknown as ReturnType<typeof useGetCommentReplies>)

    render(<RepliesList postId="post-1" commentId="comment-1" />)

    expect(
      screen.getByText('No replies yet. Be the first to reply.'),
    ).toBeInTheDocument()
  })

  it('renders the replies from all loaded pages', () => {
    mockedUseGetCommentReplies.mockReturnValue({
      data: {
        pages: [
          { data: { replies: [testReply] } },
          {
            data: {
              replies: [
                {
                  ...testReply,
                  _id: 'reply-2',
                  id: 'reply-2',
                  content: 'Another test reply',
                },
              ],
            },
          },
        ],
      },
      isPending: false,
      isLoadingError: false,
      isFetchNextPageError: false,
      refetch: refetchMock,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
    } as unknown as ReturnType<typeof useGetCommentReplies>)

    render(<RepliesList postId="post-1" commentId="comment-1" />)

    expect(screen.getByText('This is a test reply')).toBeInTheDocument()
    expect(screen.getByText('Another test reply')).toBeInTheDocument()
  })

  it('loads the next page when clicking Load more replies', () => {
    mockedUseGetCommentReplies.mockReturnValue({
      data: {
        pages: [{ data: { replies: [testReply] } }],
      },
      isPending: false,
      isLoadingError: false,
      isFetchNextPageError: false,
      refetch: refetchMock,
      hasNextPage: true,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
    } as unknown as ReturnType<typeof useGetCommentReplies>)

    render(<RepliesList postId="post-1" commentId="comment-1" />)

    fireEvent.click(screen.getByRole('button', { name: 'Load more replies' }))

    expect(fetchNextPageMock).toHaveBeenCalledOnce()
  })

  it('disables Load more while fetching the next page', () => {
    mockedUseGetCommentReplies.mockReturnValue({
      data: {
        pages: [{ data: { replies: [testReply] } }],
      },
      isPending: false,
      isLoadingError: false,
      isFetchNextPageError: false,
      refetch: refetchMock,
      hasNextPage: true,
      isFetchingNextPage: true,
      fetchNextPage: fetchNextPageMock,
    } as unknown as ReturnType<typeof useGetCommentReplies>)

    render(<RepliesList postId="post-1" commentId="comment-1" />)

    expect(screen.getByRole('button', { name: 'Loading...' })).toBeDisabled()
  })

  it('shows an error when loading the next page fails', () => {
    mockedUseGetCommentReplies.mockReturnValue({
      data: {
        pages: [{ data: { replies: [testReply] } }],
      },
      isPending: false,
      isLoadingError: false,
      isFetchNextPageError: true,
      refetch: refetchMock,
      hasNextPage: true,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
    } as unknown as ReturnType<typeof useGetCommentReplies>)

    render(<RepliesList postId="post-1" commentId="comment-1" />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Failed to load more replies.',
    )
  })

  it('keeps existing replies visible when loading the next page fails', () => {
    mockedUseGetCommentReplies.mockReturnValue({
      data: {
        pages: [{ data: { replies: [testReply] } }],
      },
      isPending: false,
      isLoadingError: false,
      isFetchNextPageError: true,
      refetch: refetchMock,
      hasNextPage: true,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
    } as unknown as ReturnType<typeof useGetCommentReplies>)

    render(<RepliesList postId="post-1" commentId="comment-1" />)

    expect(screen.getByText('This is a test reply')).toBeInTheDocument()
  })

  it('retries loading the next page when clicking Try again', () => {
    mockedUseGetCommentReplies.mockReturnValue({
      data: {
        pages: [{ data: { replies: [testReply] } }],
      },
      isPending: false,
      isLoadingError: false,
      isFetchNextPageError: true,
      refetch: refetchMock,
      hasNextPage: true,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
    } as unknown as ReturnType<typeof useGetCommentReplies>)

    render(<RepliesList postId="post-1" commentId="comment-1" />)

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(fetchNextPageMock).toHaveBeenCalledOnce()
  })

  it('keeps AddReplyForm visible when loading replies fails', () => {
    mockedUseGetCommentReplies.mockReturnValue({
      data: undefined,
      isPending: false,
      isLoadingError: true,
      isFetchNextPageError: false,
      refetch: refetchMock,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
    } as unknown as ReturnType<typeof useGetCommentReplies>)

    render(<RepliesList postId="post-1" commentId="comment-1" />)

    expect(screen.getByTestId('add-reply-form')).toBeInTheDocument()
  })

  it('passes the correct IDs to the hook and AddReplyForm', () => {
    render(<RepliesList postId="post-1" commentId="comment-1" />)

    expect(mockedUseGetCommentReplies).toHaveBeenCalledWith(
      'post-1',
      'comment-1',
      true,
    )

    expect(screen.getByTestId('add-reply-form')).toHaveTextContent(
      'post-1 / comment-1',
    )
  })
})
