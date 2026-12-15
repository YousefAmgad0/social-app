import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import PostCard from '@/features/posts/components/PostCard'
import { useDeletePost } from '@/features/posts/hooks/useDeletePost'
import { useLikePost } from '@/features/posts/hooks/useLikePost'
import { useBookmarkPost } from '@/features/posts/hooks/useBookmarkPost'
import { copyToClipboard } from '@/shared/lib/copyToClipboard'
import type { Post } from '@/features/posts/types/post.types'

const mocks = vi.hoisted(() => ({
  copyToClipboard: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}))

vi.mock('@/shared/lib/copyToClipboard', () => ({
  copyToClipboard: mocks.copyToClipboard,
}))

vi.mock('sonner', () => ({
  toast: {
    success: mocks.toastSuccess,
    error: mocks.toastError,
  },
}))

vi.mock('@/features/posts/hooks/useDeletePost', () => ({
  useDeletePost: vi.fn(),
}))

vi.mock('@/features/posts/hooks/useLikePost', () => ({
  useLikePost: vi.fn(),
}))

vi.mock('@/features/posts/hooks/useBookmarkPost', () => ({
  useBookmarkPost: vi.fn(),
}))

vi.mock('@/features/posts/components/ConfirmDialog', () => ({
  default: () => null,
}))

vi.mock('@/features/posts/components/EditPostDialog', () => ({
  default: () => null,
}))

vi.mock('@/features/posts/components/PostActionsMenu', () => ({
  default: () => null,
}))

vi.mock('@/features/posts/components/PostLikesDialog', () => ({
  default: () => null,
}))

vi.mock('@/features/posts/components/SharePostDialog', () => ({
  default: () => null,
}))

const mockedUseDeletePost = vi.mocked(useDeletePost)
const mockedUseLikePost = vi.mocked(useLikePost)
const mockedUseBookmarkPost = vi.mocked(useBookmarkPost)
const mockedCopyToClipboard = vi.mocked(copyToClipboard)

const bookmarkMutate =
  vi.fn<(postId: string, options?: { onError?: () => void }) => void>()

const testPost = {
  _id: 'post-1',
  id: 'post-1',
  body: 'My test post',
  privacy: 'public',
  user: {
    _id: 'user-1',
    name: 'John Doe',
    username: 'johndoe',
    photo: 'https://example.com/profile.jpg',
  },
  sharedPost: null,
  likes: [],
  createdAt: '2026-12-05T12:00:00.000Z',
  commentsCount: 0,
  topComment: null,
  sharesCount: 0,
  likesCount: 0,
  isShare: false,
  bookmarked: false,
} satisfies Post

describe('PostCard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    bookmarkMutate.mockReset()

    mockedUseDeletePost.mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as unknown as ReturnType<typeof useDeletePost>)

    mockedUseLikePost.mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as unknown as ReturnType<typeof useLikePost>)

    mockedUseBookmarkPost.mockReturnValue({
      mutate: bookmarkMutate,
      isPending: false,
    } as unknown as ReturnType<typeof useBookmarkPost>)
  })

  it('copies the correct post link', async () => {
    mockedCopyToClipboard.mockResolvedValue(true)

    render(
      <MemoryRouter>
        <PostCard post={testPost} />
      </MemoryRouter>,
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Copy link to post by John Doe',
      }),
    )

    await waitFor(() => {
      expect(mockedCopyToClipboard).toHaveBeenCalledWith(
        `${window.location.origin}/posts/post-1`,
      )
    })

    expect(mocks.toastSuccess).toHaveBeenCalledWith('Link copied')
  })

  it('shows an error when copying the post link fails', async () => {
    mockedCopyToClipboard.mockResolvedValue(false)

    render(
      <MemoryRouter>
        <PostCard post={testPost} />
      </MemoryRouter>,
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Copy link to post by John Doe',
      }),
    )

    await waitFor(() => {
      expect(mocks.toastError).toHaveBeenCalledWith('Failed to copy link')
    })
  })

  it('shows Save with aria-pressed false when the post is not bookmarked', () => {
    render(
      <MemoryRouter>
        <PostCard post={testPost} />
      </MemoryRouter>,
    )

    const button = screen.getByRole('button', { name: 'Save' })

    expect(button.getAttribute('aria-pressed')).toBe('false')
  })

  it('shows Saved with aria-pressed true when the post is bookmarked', () => {
    render(
      <MemoryRouter>
        <PostCard post={{ ...testPost, bookmarked: true }} />
      </MemoryRouter>,
    )

    const button = screen.getByRole('button', { name: 'Saved' })

    expect(button.getAttribute('aria-pressed')).toBe('true')
  })

  it('disables the bookmark button while the mutation is pending', () => {
    mockedUseBookmarkPost.mockReturnValue({
      mutate: bookmarkMutate,
      isPending: true,
    } as unknown as ReturnType<typeof useBookmarkPost>)

    render(
      <MemoryRouter>
        <PostCard post={testPost} />
      </MemoryRouter>,
    )

    const button = screen.getByRole('button', { name: 'Updating...' })

    expect(button.hasAttribute('disabled')).toBe(true)
    expect(button.getAttribute('aria-pressed')).toBe('false')
  })

  it('shows an error toast when bookmarking fails', () => {
    bookmarkMutate.mockImplementation((_postId, options) => {
      options?.onError?.()
    })

    render(
      <MemoryRouter>
        <PostCard post={testPost} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(bookmarkMutate).toHaveBeenCalledWith(
      'post-1',
      expect.objectContaining({
        onError: expect.any(Function),
      }),
    )

    expect(mocks.toastError).toHaveBeenCalledWith(
      'Failed to update bookmark. Please try again.',
    )
  })
})
