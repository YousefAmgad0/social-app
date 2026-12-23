import { useState } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { toast } from 'sonner'

import EditCommentDialog from '@/features/posts/components/EditCommentDialog'
import { useUpdateComment } from '@/features/posts/hooks/useUpdateComment'
import type { PostComment } from '@/features/posts/types/post.types'

vi.mock('@/features/posts/hooks/useUpdateComment', () => ({
  useUpdateComment: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

const mockedUseUpdateComment = vi.mocked(useUpdateComment)
const mockedToast = vi.mocked(toast)

const mutateMock = vi.fn()
const focusMock = vi.fn()

const testComment = {
  _id: 'comment-1',
  content: 'Original comment content',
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

const returnFocusRef = {
  current: {
    focus: focusMock,
  },
} as unknown as React.RefObject<HTMLButtonElement | null>

describe('EditCommentDialog', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }

    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    }

    vi.clearAllMocks()
    mutateMock.mockReset()

    mockedUseUpdateComment.mockReturnValue({
      mutate: mutateMock,
      isPending: false,
    } as unknown as ReturnType<typeof useUpdateComment>)
  })

  it('renders the current comment content', () => {
    render(
      <EditCommentDialog
        comment={testComment}
        postId="post-1"
        open={true}
        onOpenChange={vi.fn()}
        returnFocusRef={returnFocusRef}
      />,
    )

    expect(screen.getByLabelText('Comment content')).toHaveValue(
      'Original comment content',
    )
  })

  it('keeps save disabled when there are no changes', () => {
    render(
      <EditCommentDialog
        comment={testComment}
        postId="post-1"
        open={true}
        onOpenChange={vi.fn()}
        returnFocusRef={returnFocusRef}
      />,
    )

    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
  })

  it('submits the updated comment and shows a success toast', async () => {
    const onOpenChange = vi.fn()

    mutateMock.mockImplementation((_variables, options) => {
      options?.onSuccess?.()
    })

    render(
      <EditCommentDialog
        comment={testComment}
        postId="post-1"
        open={true}
        onOpenChange={onOpenChange}
        returnFocusRef={returnFocusRef}
      />,
    )

    fireEvent.change(screen.getByLabelText('Comment content'), {
      target: {
        value: 'Updated comment content',
      },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => {
      expect(mutateMock).toHaveBeenCalledWith(
        {
          postId: 'post-1',
          commentId: 'comment-1',
          input: {
            content: 'Updated comment content',
          },
        },
        expect.objectContaining({
          onSuccess: expect.any(Function),
          onError: expect.any(Function),
        }),
      )
    })

    expect(mockedToast.success).toHaveBeenCalledWith(
      'Comment updated successfully',
    )

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('shows an error toast when updating the comment fails', async () => {
    mutateMock.mockImplementation((_variables, options) => {
      options?.onError?.(new Error('Update failed'))
    })

    render(
      <EditCommentDialog
        comment={testComment}
        postId="post-1"
        open={true}
        onOpenChange={vi.fn()}
        returnFocusRef={returnFocusRef}
      />,
    )

    fireEvent.change(screen.getByLabelText('Comment content'), {
      target: {
        value: 'Updated comment content',
      },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => {
      expect(mockedToast.error).toHaveBeenCalledWith(
        'Failed to update comment. Please try again.',
      )
    })

    expect(mutateMock).toHaveBeenCalled()
  })

  it('shows the updated content when reopening the dialog after saving', async () => {
    let updateCommentInHarness = () => {}

    mutateMock.mockImplementation((_variables, options) => {
      updateCommentInHarness()
      options?.onSuccess?.()
    })

    function TestHarness() {
      const [comment, setComment] = useState(testComment)
      const [open, setOpen] = useState(true)

      updateCommentInHarness = () => {
        setComment({
          ...testComment,
          content: 'Updated comment content',
        })
      }

      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open edit dialog
          </button>

          <EditCommentDialog
            comment={comment}
            postId="post-1"
            open={open}
            onOpenChange={setOpen}
            returnFocusRef={returnFocusRef}
          />
        </>
      )
    }

    render(<TestHarness />)

    fireEvent.change(screen.getByLabelText('Comment content'), {
      target: {
        value: 'Updated comment content',
      },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: 'Open edit dialog' }))

    expect(await screen.findByLabelText('Comment content')).toHaveValue(
      'Updated comment content',
    )
  })

  // Accessibility: closing the dialog must restore focus to its trigger.
  it('closes and restores focus when clicking Cancel', () => {
    const onOpenChange = vi.fn()

    render(
      <EditCommentDialog
        comment={testComment}
        postId="post-1"
        open={true}
        onOpenChange={onOpenChange}
        returnFocusRef={returnFocusRef}
      />,
    )

    const dialog = screen.getByRole('dialog', { name: 'Edit comment' })

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(dialog).not.toHaveAttribute('open')
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(focusMock).toHaveBeenCalledTimes(1)
  })

  // Accessibility: prevent Escape from closing the dialog during submission.
  it('prevents closing with Escape while updating is pending', () => {
    mockedUseUpdateComment.mockReturnValue({
      mutate: mutateMock,
      isPending: true,
    } as unknown as ReturnType<typeof useUpdateComment>)

    render(
      <EditCommentDialog
        comment={testComment}
        postId="post-1"
        open={true}
        onOpenChange={vi.fn()}
        returnFocusRef={returnFocusRef}
      />,
    )

    const dialog = screen.getByRole('dialog', { name: 'Edit comment' })

    const cancelEvent = new Event('cancel', {
      bubbles: false,
      cancelable: true,
    })

    fireEvent(dialog, cancelEvent)

    expect(cancelEvent.defaultPrevented).toBe(true)
    expect(dialog).toHaveAttribute('open')

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Saving...' })).toBeDisabled()
  })
})
