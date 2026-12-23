import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import CreateCommentForm from '@/features/posts/components/CreateCommentForm'
import { useCreateComment } from '@/features/posts/hooks/useCreateComment'
import type { CreateCommentInput } from '@/features/posts/types/post.types'

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}))

vi.mock('@/features/posts/hooks/useCreateComment', () => ({
  useCreateComment: vi.fn(() => ({
    mutate: mocks.mutate,
    isPending: false,
  })),
}))

vi.mock('sonner', () => ({
  toast: {
    success: mocks.toastSuccess,
    error: mocks.toastError,
  },
}))

const mockedUseCreateComment = vi.mocked(useCreateComment)

type MutationCallbacks = {
  onSuccess?: () => void
  onError?: () => void
}

interface CreateCommentVariables {
  postId: string
  input: CreateCommentInput
}

function getMutationCallbacks(): MutationCallbacks {
  const call = mocks.mutate.mock.calls[0] as unknown as [
    CreateCommentVariables,
    MutationCallbacks,
  ]

  return call[1]
}

describe('CreateCommentForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: vi.fn(() => 'blob:comment-preview'),
    })

    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: vi.fn(),
    })

    mockedUseCreateComment.mockReturnValue({
      mutate: mocks.mutate,
      isPending: false,
    } as unknown as ReturnType<typeof useCreateComment>)
  })

  it('shows a validation error when submitting an empty form', async () => {
    render(<CreateCommentForm postId="post-1" />)

    fireEvent.click(screen.getByRole('button', { name: 'Add Comment' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Comment must be at least 2 characters long.',
    )

    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('submits a text comment with the correct post ID', async () => {
    render(<CreateCommentForm postId="post-1" />)

    fireEvent.change(screen.getByLabelText('Comment content'), {
      target: { value: '  My first comment  ' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Add Comment' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalledWith(
        {
          postId: 'post-1',
          input: {
            content: 'My first comment',
            image: undefined,
          },
        },
        expect.objectContaining({
          onSuccess: expect.any(Function),
          onError: expect.any(Function),
        }),
      )
    })
  })

  it('shows an image preview and submits a text comment with an image', async () => {
    render(<CreateCommentForm postId="post-1" />)

    const image = new File(['image content'], 'photo.png', {
      type: 'image/png',
    })

    fireEvent.change(screen.getByLabelText('Choose image'), {
      target: { files: [image] },
    })

    expect(screen.getByAltText('Selected comment preview')).toHaveAttribute(
      'src',
      'blob:comment-preview',
    )

    fireEvent.change(screen.getByLabelText('Comment content'), {
      target: { value: 'Comment with image' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Add Comment' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalledWith(
        {
          postId: 'post-1',
          input: {
            content: 'Comment with image',
            image,
          },
        },
        expect.objectContaining({
          onSuccess: expect.any(Function),
          onError: expect.any(Function),
        }),
      )
    })
  })

  it('removes the selected image', async () => {
    render(<CreateCommentForm postId="post-1" />)

    const image = new File(['image content'], 'photo.png', {
      type: 'image/png',
    })

    fireEvent.change(screen.getByLabelText('Choose image'), {
      target: { files: [image] },
    })

    expect(
      await screen.findByAltText('Selected comment preview'),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Remove image' }))

    await waitFor(() => {
      expect(
        screen.queryByAltText('Selected comment preview'),
      ).not.toBeInTheDocument()
    })
  })

  it('clears the form after successful submission', async () => {
    render(<CreateCommentForm postId="post-1" />)

    const textarea = screen.getByLabelText('Comment content')

    fireEvent.change(textarea, {
      target: { value: 'My successful comment' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Add Comment' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalled()
    })

    act(() => {
      getMutationCallbacks().onSuccess?.()
    })

    expect(mocks.toastSuccess).toHaveBeenCalledWith(
      'Comment added successfully',
    )

    expect(textarea).toHaveValue('')
  })

  it('keeps form values after failed submission', async () => {
    render(<CreateCommentForm postId="post-1" />)

    const textarea = screen.getByLabelText('Comment content')

    fireEvent.change(textarea, {
      target: { value: 'My comment should stay' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Add Comment' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalled()
    })

    act(() => {
      getMutationCallbacks().onError?.()
    })

    expect(mocks.toastError).toHaveBeenCalledWith(
      'Failed to add comment. Please try again.',
    )

    expect(textarea).toHaveValue('My comment should stay')
  })

  it('rejects an image with an unsupported file type and associates its error with the input', async () => {
    render(<CreateCommentForm postId="post-1" />)

    const imageInput = screen.getByLabelText('Choose image')

    const invalidImage = new File(['not an image'], 'document.txt', {
      type: 'text/plain',
    })

    fireEvent.change(imageInput, {
      target: { files: [invalidImage] },
    })

    fireEvent.change(screen.getByLabelText('Comment content'), {
      target: { value: 'My comment' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Add Comment' }))

    const errorMessage = await screen.findByText(
      'Please select a JPEG, PNG, or WebP image.',
    )

    expect(errorMessage).toBeInTheDocument()
    expect(imageInput).toHaveAttribute('aria-invalid', 'true')
    expect(imageInput).toHaveAttribute(
      'aria-describedby',
      'comment-image-error',
    )
    expect(errorMessage).toHaveAttribute('id', 'comment-image-error')

    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('rejects an image larger than 5 MB', async () => {
    render(<CreateCommentForm postId="post-1" />)

    const oversizedImage = new File(
      [new Uint8Array(5 * 1024 * 1024 + 1)],
      'large-image.png',
      { type: 'image/png' },
    )

    fireEvent.change(screen.getByLabelText('Choose image'), {
      target: { files: [oversizedImage] },
    })

    fireEvent.change(screen.getByLabelText('Comment content'), {
      target: { value: 'My comment' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Add Comment' }))

    expect(
      await screen.findByText('Image size must not exceed 5 MB.'),
    ).toBeInTheDocument()

    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('prevents submitting again while a request is pending', async () => {
    const { rerender } = render(<CreateCommentForm postId="post-1" />)

    fireEvent.change(screen.getByLabelText('Comment content'), {
      target: { value: 'My comment' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Add Comment' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalledTimes(1)
    })

    mockedUseCreateComment.mockReturnValue({
      mutate: mocks.mutate,
      isPending: true,
    } as unknown as ReturnType<typeof useCreateComment>)

    rerender(<CreateCommentForm postId="post-1" />)

    const submitButton = screen.getByRole('button', { name: 'Adding...' })

    expect(submitButton).toBeDisabled()

    fireEvent.click(submitButton)

    expect(mocks.mutate).toHaveBeenCalledTimes(1)
  })
})
