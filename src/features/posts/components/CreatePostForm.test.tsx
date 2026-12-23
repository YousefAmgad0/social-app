import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import CreatePostForm from '@/features/posts/components/CreatePostForm'
import { useCreatePost } from '@/features/posts/hooks/useCreatePost'
import type { CreatePostInput } from '@/features/posts/types/post.types'

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}))

vi.mock('@/features/posts/hooks/useCreatePost', () => ({
  useCreatePost: vi.fn(() => ({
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

const mockedUseCreatePost = vi.mocked(useCreatePost)

type MutationCallbacks = {
  onSuccess?: () => void
  onError?: () => void
}

function getMutationCallbacks(): MutationCallbacks {
  const call = mocks.mutate.mock.calls[0] as unknown as [
    CreatePostInput,
    MutationCallbacks,
  ]

  return call[1]
}

describe('CreatePostForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: vi.fn(() => 'blob:preview-image'),
    })

    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: vi.fn(),
    })

    mockedUseCreatePost.mockReturnValue({
      mutate: mocks.mutate,
      isPending: false,
    } as unknown as ReturnType<typeof useCreatePost>)
  })

  it('shows a validation error when submitting an empty form', async () => {
    render(<CreatePostForm />)

    fireEvent.click(screen.getByRole('button', { name: 'Publish Post' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Write something or select an image to create a post.',
    )

    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('submits a text-only post', async () => {
    render(<CreatePostForm />)

    fireEvent.change(screen.getByLabelText('Post content'), {
      target: { value: 'My first post' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Publish Post' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalledWith(
        { body: 'My first post', image: undefined },
        expect.objectContaining({
          onSuccess: expect.any(Function),
          onError: expect.any(Function),
        }),
      )
    })
  })

  it('shows an image preview and submits an image-only post', async () => {
    render(<CreatePostForm />)

    const image = new File(['image content'], 'photo.png', {
      type: 'image/png',
    })

    fireEvent.change(screen.getByLabelText('Choose image'), {
      target: { files: [image] },
    })

    expect(screen.getByAltText('Selected post preview')).toHaveAttribute(
      'src',
      'blob:preview-image',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Publish Post' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalledWith(
        { body: '', image },
        expect.objectContaining({
          onSuccess: expect.any(Function),
          onError: expect.any(Function),
        }),
      )
    })
  })

  it('removes the selected image', async () => {
    render(<CreatePostForm />)

    const image = new File(['image content'], 'photo.png', {
      type: 'image/png',
    })

    fireEvent.change(screen.getByLabelText('Choose image'), {
      target: { files: [image] },
    })

    await waitFor(() => {
      expect(screen.getByAltText('Selected post preview')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: 'Remove image' }))

    await waitFor(() => {
      expect(
        screen.queryByAltText('Selected post preview'),
      ).not.toBeInTheDocument()
    })
  })

  it('clears the form after successful submission', async () => {
    render(<CreatePostForm />)

    const textarea = screen.getByLabelText('Post content')

    fireEvent.change(textarea, {
      target: { value: 'My successful post' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Publish Post' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalled()
    })

    act(() => {
      getMutationCallbacks().onSuccess?.()
    })

    expect(mocks.toastSuccess).toHaveBeenCalledWith('Post created successfully')

    expect(textarea).toHaveValue('')
  })

  it('keeps form values after failed submission', async () => {
    render(<CreatePostForm />)

    const textarea = screen.getByLabelText('Post content')

    fireEvent.change(textarea, {
      target: { value: 'My post should stay' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Publish Post' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalled()
    })

    act(() => {
      getMutationCallbacks().onError?.()
    })

    expect(mocks.toastError).toHaveBeenCalledWith(
      'Failed to create post. Please try again.',
    )

    expect(textarea).toHaveValue('My post should stay')
  })

  it('rejects an image with an unsupported file type and associates its error with the input', async () => {
    render(<CreatePostForm />)

    const imageInput = screen.getByLabelText('Choose image')

    const invalidImage = new File(['not an image'], 'document.txt', {
      type: 'text/plain',
    })

    fireEvent.change(imageInput, {
      target: { files: [invalidImage] },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Publish Post' }))

    const errorMessage = await screen.findByText(
      'Please select a JPEG, PNG, or WebP image.',
    )

    expect(imageInput).toHaveAttribute('aria-invalid', 'true')
    expect(imageInput).toHaveAttribute('aria-describedby', 'post-image-error')
    expect(errorMessage).toHaveAttribute('id', 'post-image-error')

    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('rejects an image larger than 5 MB', async () => {
    render(<CreatePostForm />)

    const oversizedImage = new File(
      [new Uint8Array(5 * 1024 * 1024 + 1)],
      'large-image.png',
      { type: 'image/png' },
    )

    fireEvent.change(screen.getByLabelText('Choose image'), {
      target: { files: [oversizedImage] },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Publish Post' }))

    expect(
      await screen.findByText('Image size must not exceed 5 MB.'),
    ).toBeInTheDocument()

    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('prevents submitting again while a request is pending', async () => {
    const { rerender } = render(<CreatePostForm />)

    fireEvent.change(screen.getByLabelText('Post content'), {
      target: { value: 'My post' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Publish Post' }))

    await waitFor(() => {
      expect(mocks.mutate).toHaveBeenCalledTimes(1)
    })

    mockedUseCreatePost.mockReturnValue({
      mutate: mocks.mutate,
      isPending: true,
    } as unknown as ReturnType<typeof useCreatePost>)

    rerender(<CreatePostForm />)

    const publishButton = screen.getByRole('button', {
      name: 'Publishing...',
    })

    expect(publishButton).toBeDisabled()

    fireEvent.click(publishButton)

    expect(mocks.mutate).toHaveBeenCalledTimes(1)
  })
})
