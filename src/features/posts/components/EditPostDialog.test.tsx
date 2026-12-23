import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Post } from '@/features/posts/types/post.types'

import EditPostDialog from '@/features/posts/components/EditPostDialog'

const { mutateMock, toastSuccessMock, toastErrorMock } = vi.hoisted(() => ({
  mutateMock: vi.fn(),
  toastSuccessMock: vi.fn(),
  toastErrorMock: vi.fn(),
}))

vi.mock('@/features/posts/hooks/useUpdatePost', () => ({
  useUpdatePost: () => ({
    mutate: mutateMock,
    isPending: false,
  }),
}))

vi.mock('sonner', () => ({
  toast: {
    success: toastSuccessMock,
    error: toastErrorMock,
  },
}))

const mockPost: Post = {
  _id: 'post-1',
  id: 'post-1',
  body: 'Original post content',
  image: undefined,
  privacy: 'public',
  user: {
    _id: 'user-1',
    name: 'Test User',
    username: 'testuser',
    photo: 'https://example.com/avatar.jpg',
  },
  sharedPost: null,
  likes: [],
  createdAt: '2026-01-01T10:00:00.000Z',
  commentsCount: 0,
  topComment: null,
  sharesCount: 0,
  likesCount: 0,
  isShare: false,
  bookmarked: false,
}

const onOpenChange = vi.fn()
const focusMock = vi.fn()

const returnFocusRef = {
  current: {
    focus: focusMock,
  },
} as unknown as React.RefObject<HTMLButtonElement | null>

function renderEditPostDialog() {
  return render(
    <EditPostDialog
      post={mockPost}
      open
      onOpenChange={onOpenChange}
      returnFocusRef={returnFocusRef}
    />,
  )
}

describe('EditPostDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }

    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    }
  })

  it('renders an accessible edit dialog with the current post content', () => {
    renderEditPostDialog()

    expect(
      screen.getByRole('dialog', { name: 'Edit post' }),
    ).toBeInTheDocument()

    expect(screen.getByRole('textbox', { name: 'Post content' })).toHaveValue(
      'Original post content',
    )

    expect(screen.getByText('Choose new image')).toBeInTheDocument()
  })

  it('disables Save changes when there are no changes', () => {
    renderEditPostDialog()

    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
  })

  it('enables Save changes when the post content changes', () => {
    renderEditPostDialog()

    fireEvent.change(screen.getByRole('textbox', { name: 'Post content' }), {
      target: { value: 'Updated post content' },
    })

    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled()
  })

  it('submits only the changed post content', async () => {
    renderEditPostDialog()

    fireEvent.change(screen.getByRole('textbox', { name: 'Post content' }), {
      target: { value: 'Updated post content' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => {
      expect(mutateMock).toHaveBeenCalledTimes(1)
    })

    expect(mutateMock).toHaveBeenCalledWith(
      {
        postId: 'post-1',
        input: {
          body: 'Updated post content',
        },
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      }),
    )
  })

  it('shows a success message and closes after a successful update', async () => {
    mutateMock.mockImplementation((_variables, options) => {
      options.onSuccess()
    })

    renderEditPostDialog()

    fireEvent.change(screen.getByRole('textbox', { name: 'Post content' }), {
      target: { value: 'Updated post content' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => {
      expect(toastSuccessMock).toHaveBeenCalledWith('Post updated successfully')
    })

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('shows an error message when the update fails', async () => {
    mutateMock.mockImplementation((_variables, options) => {
      options.onError()
    })

    renderEditPostDialog()

    fireEvent.change(screen.getByRole('textbox', { name: 'Post content' }), {
      target: { value: 'Updated post content' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => {
      expect(toastErrorMock).toHaveBeenCalledWith(
        'Failed to update post. Please try again.',
      )
    })
  })

  it('closes and restores focus when clicking Cancel', () => {
    renderEditPostDialog()

    const dialog = screen.getByRole('dialog', { name: 'Edit post' })

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(dialog).not.toHaveAttribute('open')
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(focusMock).toHaveBeenCalledTimes(1)
  })

  it('restores focus when clicking the close button', () => {
    renderEditPostDialog()

    fireEvent.click(screen.getByRole('button', { name: 'Close edit dialog' }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(focusMock).toHaveBeenCalledTimes(1)
  })
})
