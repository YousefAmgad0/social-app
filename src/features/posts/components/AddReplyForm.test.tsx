import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import AddReplyForm from '@/features/posts/components/AddReplyForm'
import { useCreateReply } from '@/features/posts/hooks/useCreateReply'
import type { CreateReplyInput } from '@/features/posts/types/post.types'

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}))

vi.mock('@/features/posts/hooks/useCreateReply', () => ({
  useCreateReply: vi.fn(() => ({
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

const mockedUseCreateReply = vi.mocked(useCreateReply)

type MutationCallbacks = {
  onSuccess?: () => void
  onError?: () => void
}

interface CreateReplyVariables {
  postId: string
  commentId: string
  input: CreateReplyInput
}

function getMutationCallbacks(): MutationCallbacks {
  const call = mocks.mutate.mock.calls[0] as unknown as [
    CreateReplyVariables,
    MutationCallbacks,
  ]

  return call[1]
}

describe('AddReplyForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: vi.fn(() => 'blob:reply-preview'),
    })

    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: vi.fn(),
    })

    mockedUseCreateReply.mockReturnValue({
      mutate: mocks.mutate,
      isPending: false,
    } as unknown as ReturnType<typeof useCreateReply>)
  })

  it('shows a validation error when submitting an empty form', async () => {
    render(<AddReplyForm postId="post-1" commentId="comment-1" />)

    fireEvent.click(screen.getByRole('button', { name: 'Add Reply' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Reply cannot be empty.',
    )

    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('submits a text reply with the correct post and comment IDs', async () => {
    render(<AddReplyForm postId="post-1" commentId="comment-1" />)

    fireEvent.change(screen.getByLabelText('Reply content'), {
      target: { value: '  My first reply  ' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Add Reply' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalledWith(
        {
          postId: 'post-1',
          commentId: 'comment-1',
          input: {
            content: 'My first reply',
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

  it('shows an image preview and submits a reply with an image', async () => {
    render(<AddReplyForm postId="post-1" commentId="comment-1" />)

    const image = new File(['image content'], 'photo.png', {
      type: 'image/png',
    })

    fireEvent.change(screen.getByLabelText('Add image'), {
      target: { files: [image] },
    })

    expect(screen.getByAltText('Selected reply preview')).toHaveAttribute(
      'src',
      'blob:reply-preview',
    )

    fireEvent.change(screen.getByLabelText('Reply content'), {
      target: { value: 'Reply with image' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Add Reply' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalledWith(
        {
          postId: 'post-1',
          commentId: 'comment-1',
          input: {
            content: 'Reply with image',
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
    render(<AddReplyForm postId="post-1" commentId="comment-1" />)

    const image = new File(['image content'], 'photo.png', {
      type: 'image/png',
    })

    await act(async () => {
      fireEvent.change(screen.getByLabelText('Add image'), {
        target: { files: [image] },
      })
    })

    expect(
      await screen.findByAltText('Selected reply preview'),
    ).toBeInTheDocument()

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Remove image' }))
    })

    expect(
      screen.queryByAltText('Selected reply preview'),
    ).not.toBeInTheDocument()
  })

  it('clears the form after successful submission', async () => {
    render(<AddReplyForm postId="post-1" commentId="comment-1" />)

    const textarea = screen.getByLabelText('Reply content')

    fireEvent.change(textarea, {
      target: { value: 'My successful reply' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Add Reply' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalled()
    })

    act(() => {
      getMutationCallbacks().onSuccess?.()
    })

    expect(mocks.toastSuccess).toHaveBeenCalledWith('Reply added successfully')

    expect(textarea).toHaveValue('')
  })

  it('keeps form values after failed submission', async () => {
    render(<AddReplyForm postId="post-1" commentId="comment-1" />)

    const textarea = screen.getByLabelText('Reply content')

    fireEvent.change(textarea, {
      target: { value: 'My reply should stay' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Add Reply' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalled()
    })

    act(() => {
      getMutationCallbacks().onError?.()
    })

    expect(mocks.toastError).toHaveBeenCalledWith(
      'Failed to add reply. Please try again.',
    )

    expect(textarea).toHaveValue('My reply should stay')
  })

  it('rejects an image with an unsupported file type and associates its error with the input', async () => {
    render(<AddReplyForm postId="post-1" commentId="comment-1" />)

    const imageInput = screen.getByLabelText('Add image')

    const invalidImage = new File(['not an image'], 'document.txt', {
      type: 'text/plain',
    })

    fireEvent.change(imageInput, {
      target: { files: [invalidImage] },
    })

    fireEvent.change(screen.getByLabelText('Reply content'), {
      target: { value: 'My reply' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Add Reply' }))

    const errorMessage = await screen.findByText(
      'Please select a JPEG, PNG, or WebP image.',
    )

    const errorId = `${imageInput.id}-error`

    expect(errorMessage).toBeInTheDocument()
    expect(imageInput).toHaveAttribute('aria-invalid', 'true')
    expect(imageInput).toHaveAttribute('aria-describedby', errorId)
    expect(errorMessage).toHaveAttribute('id', errorId)

    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('rejects an image larger than 5 MB', async () => {
    render(<AddReplyForm postId="post-1" commentId="comment-1" />)

    const oversizedImage = new File(
      [new Uint8Array(5 * 1024 * 1024 + 1)],
      'large-image.png',
      { type: 'image/png' },
    )

    fireEvent.change(screen.getByLabelText('Add image'), {
      target: { files: [oversizedImage] },
    })

    fireEvent.change(screen.getByLabelText('Reply content'), {
      target: { value: 'My reply' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Add Reply' }))

    expect(
      await screen.findByText('Image size must not exceed 5 MB.'),
    ).toBeInTheDocument()

    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('prevents submitting again while a request is pending', async () => {
    const { rerender } = render(
      <AddReplyForm postId="post-1" commentId="comment-1" />,
    )

    fireEvent.change(screen.getByLabelText('Reply content'), {
      target: { value: 'My reply' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Add Reply' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalledTimes(1)
    })

    mockedUseCreateReply.mockReturnValue({
      mutate: mocks.mutate,
      isPending: true,
    } as unknown as ReturnType<typeof useCreateReply>)

    rerender(<AddReplyForm postId="post-1" commentId="comment-1" />)

    const submitButton = screen.getByRole('button', { name: 'Replying...' })

    expect(submitButton).toBeDisabled()

    fireEvent.click(submitButton)

    expect(mocks.mutate).toHaveBeenCalledTimes(1)
  })
})
