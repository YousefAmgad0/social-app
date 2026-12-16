import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { toast } from 'sonner'

import CommentCard from '@/features/posts/components/CommentCard'
import { useDeleteComment } from '@/features/posts/hooks/useDeleteComment'
import type { PostComment } from '@/features/posts/types/post.types'

vi.mock('@/features/posts/hooks/useDeleteComment', () => ({
  useDeleteComment: vi.fn(),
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

const mockedUseDeleteComment = vi.mocked(useDeleteComment)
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

describe('CommentCard', () => {
  const mutateMock = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()

    mutateMock.mockReset()

    mockedUseDeleteComment.mockReturnValue({
      mutate: mutateMock,
      isPending: false,
    } as unknown as ReturnType<typeof useDeleteComment>)
  })

  it('shows comment actions when the current user is the comment owner', () => {
    render(
      <CommentCard
        comment={testComment}
        postId="post-1"
        currentUserId="user-1"
      />,
    )

    expect(
      screen.getByRole('button', { name: 'comment actions' }),
    ).toBeInTheDocument()
  })

  it('does not show comment actions when the current user is not the owner', () => {
    render(
      <CommentCard
        comment={testComment}
        postId="post-1"
        currentUserId="user-2"
      />,
    )

    expect(
      screen.queryByRole('button', { name: 'comment actions' }),
    ).not.toBeInTheDocument()
  })

  it('does not show comment actions when currentUserId is missing', () => {
    render(<CommentCard comment={testComment} postId="post-1" />)

    expect(
      screen.queryByRole('button', { name: 'comment actions' }),
    ).not.toBeInTheDocument()
  })

  it('does not delete the comment when cancelling the confirmation dialog', () => {
    render(
      <CommentCard
        comment={testComment}
        postId="post-1"
        currentUserId="user-1"
      />,
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete comment action' }),
    )

    expect(screen.getByRole('alertdialog')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(mutateMock).not.toHaveBeenCalled()
  })

  it('deletes the comment after confirming the dialog', () => {
    render(
      <CommentCard
        comment={testComment}
        postId="post-1"
        currentUserId="user-1"
      />,
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete comment action' }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))

    expect(mutateMock).toHaveBeenCalledWith(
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
    mutateMock.mockImplementation((_variables, options) => {
      options?.onSuccess?.()
    })

    render(
      <CommentCard
        comment={testComment}
        postId="post-1"
        currentUserId="user-1"
      />,
    )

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
    mutateMock.mockImplementation((_variables, options) => {
      options?.onError?.(new Error('Delete failed'))
    })

    render(
      <CommentCard
        comment={testComment}
        postId="post-1"
        currentUserId="user-1"
      />,
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete comment action' }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))

    expect(mockedToast.error).toHaveBeenCalledWith(
      'Failed to delete comment. Please try again.',
    )

    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })
})
