import { AxiosError } from 'axios'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { toast } from 'sonner'

import CommentCard from '@/features/posts/components/CommentCard'
import { useDeleteComment } from '@/features/posts/hooks/useDeleteComment'
import { useLikeComment } from '@/features/posts/hooks/useLikeComment'
import { useGetCommentReplies } from '@/features/posts/hooks/useGetCommentReplies'
import type { PostComment } from '@/features/posts/types/post.types'

vi.mock('@/features/posts/hooks/useDeleteComment', () => ({
  useDeleteComment: vi.fn(),
}))

vi.mock('@/features/posts/hooks/useLikeComment', () => ({
  useLikeComment: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

vi.mock('@/features/posts/components/ConfirmDialog', () => ({
  default: ({
    open,
    onConfirm,
    onOpenChange,
    isPending,
  }: {
    open: boolean
    onConfirm: () => void
    onOpenChange: (open: boolean) => void
    isPending: boolean
  }) => {
    if (!open) return null

    return (
      <div role="alertdialog">
        <button onClick={() => onOpenChange(false)} disabled={isPending}>
          Cancel
        </button>

        <button onClick={onConfirm} disabled={isPending}>
          Confirm delete
        </button>
      </div>
    )
  },
}))

vi.mock('@/features/posts/components/EditCommentDialog', () => ({
  default: () => null,
}))

vi.mock('@/features/posts/components/PostActionsMenu', () => ({
  default: ({
    itemLabel,
    onDelete,
  }: {
    itemLabel: string
    onDelete: () => void
  }) => (
    <div>
      <button aria-label={`${itemLabel} actions`}>Actions</button>
      <button onClick={onDelete}>Delete comment action</button>
    </div>
  ),
}))

vi.mock('@/features/posts/components/RepliesList', () => ({
  default: ({ postId, commentId }: { postId: string; commentId: string }) => (
    <div data-testid="replies-list">
      Replies for {postId} / {commentId}
    </div>
  ),
}))

vi.mock('@/features/posts/hooks/useGetCommentReplies', () => ({
  useGetCommentReplies: vi.fn(),
}))

const mockedUseDeleteComment = vi.mocked(useDeleteComment)
const mockedUseLikeComment = vi.mocked(useLikeComment)
const mockedUseGetCommentReplies = vi.mocked(useGetCommentReplies)
const mockedToast = vi.mocked(toast)

const testComment = {
  _id: 'comment-1',
  content: 'This is a test comment',
  commentCreator: {
    _id: 'user-1',
    name: 'John Doe',
    username: 'johndoe',
    photo: 'https://example.com/profile.jpg',
  },
  post: 'post-1',
  parentComment: null,
  likes: [],
  createdAt: '2026-12-16T12:00:00.000Z',
  repliesCount: 0,
} satisfies PostComment

function renderCommentCard(props: {
  comment: PostComment
  postId: string
  currentUserId?: string
}) {
  return render(
    <MemoryRouter>
      <CommentCard {...props} />
    </MemoryRouter>,
  )
}

describe('CommentCard', () => {
  const deleteMutateMock = vi.fn()
  const likeMutateMock = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()

    deleteMutateMock.mockReset()
    likeMutateMock.mockReset()

    mockedUseDeleteComment.mockReturnValue({
      mutate: deleteMutateMock,
      isPending: false,
    } as unknown as ReturnType<typeof useDeleteComment>)

    mockedUseLikeComment.mockReturnValue({
      mutate: likeMutateMock,
      isPending: false,
    } as unknown as ReturnType<typeof useLikeComment>)

    mockedUseGetCommentReplies.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      refetch: vi.fn(),
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: vi.fn(),
    } as unknown as ReturnType<typeof useGetCommentReplies>)
  })

  it('shows comment actions when the current user is the comment owner', () => {
    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
      currentUserId: 'user-1',
    })

    expect(
      screen.getByRole('button', { name: 'comment actions' }),
    ).toBeInTheDocument()
  })

  it('does not show comment actions when the current user is not the owner', () => {
    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
      currentUserId: 'user-2',
    })

    expect(
      screen.queryByRole('button', { name: 'comment actions' }),
    ).not.toBeInTheDocument()
  })

  it('does not show comment actions when currentUserId is missing', () => {
    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
    })

    expect(
      screen.queryByRole('button', { name: 'comment actions' }),
    ).not.toBeInTheDocument()
  })

  it('shows Like and zero likes when the current user has not liked the comment', () => {
    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
      currentUserId: 'user-2',
    })

    expect(screen.getByRole('button', { name: 'Like' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )

    expect(screen.getByText('0 Likes')).toBeInTheDocument()
  })

  it('shows Unlike and the correct count when the current user liked the comment', () => {
    const likedComment = {
      ...testComment,
      likes: ['user-2'],
    }

    renderCommentCard({
      comment: likedComment,
      postId: 'post-1',
      currentUserId: 'user-2',
    })

    expect(screen.getByRole('button', { name: 'Unlike' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    expect(screen.getByText('1 Like')).toBeInTheDocument()
  })

  it('calls the like mutation with the correct post and comment IDs', () => {
    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
      currentUserId: 'user-2',
    })

    fireEvent.click(screen.getByRole('button', { name: 'Like' }))

    expect(likeMutateMock).toHaveBeenCalledWith(
      {
        postId: 'post-1',
        commentId: 'comment-1',
      },
      {
        onError: expect.any(Function),
      },
    )
  })

  it('disables the like button while the mutation is pending', () => {
    mockedUseLikeComment.mockReturnValue({
      mutate: likeMutateMock,
      isPending: true,
    } as unknown as ReturnType<typeof useLikeComment>)

    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
      currentUserId: 'user-2',
    })

    const likeButton = screen.getByRole('button', { name: 'Updating...' })

    expect(likeButton).toBeDisabled()
    expect(likeMutateMock).not.toHaveBeenCalled()
  })

  it('disables the like button when currentUserId is missing', () => {
    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
    })

    expect(screen.getByRole('button', { name: 'Like' })).toBeDisabled()
  })

  it('shows an error toast when liking the comment fails', () => {
    likeMutateMock.mockImplementation((_variables, options) => {
      options?.onError?.(new Error('Like failed'))
    })

    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
      currentUserId: 'user-2',
    })

    fireEvent.click(screen.getByRole('button', { name: 'Like' }))

    expect(mockedToast.error).toHaveBeenCalledWith(
      'Failed to update comment like. Please try again.',
    )
  })

  it('does not delete the comment when cancelling the confirmation dialog', () => {
    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
      currentUserId: 'user-1',
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete comment action' }),
    )

    expect(screen.getByRole('alertdialog')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(deleteMutateMock).not.toHaveBeenCalled()
  })

  it('deletes the comment after confirming the dialog', () => {
    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
      currentUserId: 'user-1',
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete comment action' }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))

    expect(deleteMutateMock).toHaveBeenCalledWith(
      {
        postId: 'post-1',
        commentId: 'comment-1',
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      }),
    )
  })

  it('shows a success toast after deleting the comment', () => {
    deleteMutateMock.mockImplementation((_variables, options) => {
      options?.onSuccess?.()
    })

    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
      currentUserId: 'user-1',
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete comment action' }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))

    expect(mockedToast.success).toHaveBeenCalledWith(
      'Comment deleted successfully',
    )

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('shows an error toast when deleting the comment fails', () => {
    deleteMutateMock.mockImplementation((_variables, options) => {
      options?.onError?.(new Error('Delete failed'))
    })

    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
      currentUserId: 'user-1',
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete comment action' }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))

    expect(mockedToast.error).toHaveBeenCalledWith(
      'Failed to delete comment. Please try again.',
    )

    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })

  it('shows the Reply button when the comment has no replies', () => {
    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
      currentUserId: 'user-2',
    })

    expect(screen.getByRole('button', { name: 'Reply' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )

    expect(screen.queryByTestId('replies-list')).not.toBeInTheDocument()
  })

  it('shows the correct replies count when the comment has replies', () => {
    const commentWithReplies = {
      ...testComment,
      repliesCount: 3,
    }

    renderCommentCard({
      comment: commentWithReplies,
      postId: 'post-1',
      currentUserId: 'user-2',
    })

    expect(
      screen.getByRole('button', { name: 'View Replies (3)' }),
    ).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens and closes the replies list when clicking the Reply button', () => {
    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
      currentUserId: 'user-2',
    })

    fireEvent.click(screen.getByRole('button', { name: 'Reply' }))

    expect(
      screen.getByRole('button', { name: 'Hide Replies' }),
    ).toHaveAttribute('aria-expanded', 'true')

    expect(screen.getByTestId('replies-list')).toHaveTextContent(
      'Replies for post-1 / comment-1',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Hide Replies' }))

    expect(screen.getByRole('button', { name: 'Reply' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )

    expect(screen.queryByTestId('replies-list')).not.toBeInTheDocument()
  })
  it('does not show a local error toast when liking fails due to a network error', () => {
    likeMutateMock.mockImplementation((_variables, options) => {
      options?.onError?.(
        new AxiosError('Network Error', AxiosError.ERR_NETWORK),
      )
    })

    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
      currentUserId: 'user-2',
    })

    fireEvent.click(screen.getByRole('button', { name: 'Like' }))

    expect(mockedToast.error).not.toHaveBeenCalled()
  })
  it('does not show a local error toast when deleting fails due to a network error', () => {
    deleteMutateMock.mockImplementation((_variables, options) => {
      options?.onError?.(
        new AxiosError('Network Error', AxiosError.ERR_NETWORK),
      )
    })

    renderCommentCard({
      comment: testComment,
      postId: 'post-1',
      currentUserId: 'user-1',
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete comment action' }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))

    expect(mockedToast.error).not.toHaveBeenCalled()
  })
})
