import { useState } from 'react'
import { AxiosError } from 'axios'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import PostCard from '@/features/posts/components/PostCard'
import { useDeletePost } from '@/features/posts/hooks/useDeletePost'
import { useBookmarkPost } from '@/features/posts/hooks/useBookmarkPost'
import { copyToClipboard } from '@/shared/lib/copyToClipboard'
import type { Post } from '@/features/posts/types/post.types'

const mocks = vi.hoisted(() => ({
  copyToClipboard: vi.fn(),
  likeMutation: vi.fn<(postId: string) => Promise<void>>(),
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
  useLikePost: () => {
    const [isPending, setIsPending] = useState(false)

    function mutate(
      postId: string,
      options?: { onError?: (error: unknown) => void },
    ) {
      setIsPending(true)

      void mocks
        .likeMutation(postId)
        .catch((error: unknown) => {
          options?.onError?.(error)
        })
        .finally(() => {
          setIsPending(false)
        })
    }

    return {
      mutate,
      isPending,
    }
  },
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
const mockedUseBookmarkPost = vi.mocked(useBookmarkPost)
const mockedCopyToClipboard = vi.mocked(copyToClipboard)

const bookmarkMutate =
  vi.fn<
    (postId: string, options?: { onError?: (error: unknown) => void }) => void
  >()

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
    mocks.likeMutation.mockResolvedValue(undefined)

    mockedUseDeletePost.mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as unknown as ReturnType<typeof useDeletePost>)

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
      options?.onError?.(new Error('Bookmark failed'))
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

  it('does not show a local error toast when bookmarking fails due to a network error', () => {
    bookmarkMutate.mockImplementation((_postId, options) => {
      options?.onError?.(
        new AxiosError('Network Error', AxiosError.ERR_NETWORK),
      )
    })

    render(
      <MemoryRouter>
        <PostCard post={testPost} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(mocks.toastError).not.toHaveBeenCalled()
  })

  it('shows Like with aria-pressed false when the post is not liked', () => {
    render(
      <MemoryRouter>
        <PostCard post={testPost} currentUserId="user-2" />
      </MemoryRouter>,
    )

    const button = screen.getByRole('button', { name: 'Like' })

    expect(button.getAttribute('aria-pressed')).toBe('false')
    expect(button.hasAttribute('disabled')).toBe(false)
  })

  it('shows Unlike with aria-pressed true when the post is liked', () => {
    render(
      <MemoryRouter>
        <PostCard
          post={{ ...testPost, likes: ['user-2'] }}
          currentUserId="user-2"
        />
      </MemoryRouter>,
    )

    const button = screen.getByRole('button', { name: 'Unlike' })

    expect(button.getAttribute('aria-pressed')).toBe('true')
  })

  it('disables the Like button while the mutation promise is pending', async () => {
    let resolveMutation!: () => void

    const pendingPromise = new Promise<void>((resolve) => {
      resolveMutation = resolve
    })

    mocks.likeMutation.mockReturnValue(pendingPromise)

    render(
      <MemoryRouter>
        <PostCard post={testPost} currentUserId="user-2" />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Like' }))

    const button = screen.getByRole('button', { name: 'Updating...' })

    expect(button.hasAttribute('disabled')).toBe(true)
    expect(mocks.likeMutation).toHaveBeenCalledWith('post-1')

    resolveMutation()

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Like' }).hasAttribute('disabled'),
      ).toBe(false)
    })
  })

  it('shows an error toast and re-enables the Like button when liking fails', async () => {
    mocks.likeMutation.mockRejectedValueOnce(new Error('Request failed'))

    render(
      <MemoryRouter>
        <PostCard post={testPost} currentUserId="user-2" />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Like' }))

    await waitFor(() => {
      expect(mocks.toastError).toHaveBeenCalledWith(expect.any(String))
    })

    const button = screen.getByRole('button', { name: 'Like' })

    expect(button.hasAttribute('disabled')).toBe(false)
  })

  it('does not show a local error toast when liking fails due to a network error', async () => {
    mocks.likeMutation.mockRejectedValueOnce(
      new AxiosError('Network Error', AxiosError.ERR_NETWORK),
    )

    render(
      <MemoryRouter>
        <PostCard post={testPost} currentUserId="user-2" />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Like' }))

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Like' }).hasAttribute('disabled'),
      ).toBe(false)
    })

    expect(mocks.toastError).not.toHaveBeenCalled()
  })
})
