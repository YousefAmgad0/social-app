import { fireEvent, render, screen } from '@testing-library/react'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'

import PostLikesDialog from '@/features/posts/components/PostLikesDialog'
import { useGetPostLikes } from '@/features/posts/hooks/useGetPostLikes'
import type { PostLikeUser } from '@/features/posts/types/post.types'

vi.mock('@/features/posts/hooks/useGetPostLikes', () => ({
  useGetPostLikes: vi.fn(),
}))

const mockedUseGetPostLikes = vi.mocked(useGetPostLikes)

const testUser = {
  _id: 'user-1',
  id: 'user-1',
  name: 'John Doe',
  username: 'johndoe',
  photo: 'https://example.com/john.jpg',
  followersCount: 10,
  followingCount: 5,
  bookmarksCount: 2,
} satisfies PostLikeUser

const onOpenChangeMock = vi.fn()
const focusMock = vi.fn()

const returnFocusRef = {
  current: {
    focus: focusMock,
  },
} as unknown as React.RefObject<HTMLButtonElement | null>

beforeAll(() => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.setAttribute('open', '')
    },
  })

  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    },
  })
})

function renderPostLikesDialog() {
  return render(
    <MemoryRouter>
      <PostLikesDialog
        postId="post-1"
        open
        onOpenChange={onOpenChangeMock}
        returnFocusRef={returnFocusRef}
      />
    </MemoryRouter>,
  )
}

describe('PostLikesDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows users who liked the post', () => {
    mockedUseGetPostLikes.mockReturnValue({
      data: {
        pages: [
          {
            data: {
              likes: [testUser],
            },
          },
        ],
      },
      isPending: false,
      isError: false,
      refetch: vi.fn(),
      fetchNextPage: vi.fn(),
      hasNextPage: false,
      isFetchingNextPage: false,
      isFetchNextPageError: false,
    } as unknown as ReturnType<typeof useGetPostLikes>)

    renderPostLikesDialog()

    expect(
      screen.getByRole('dialog', {
        name: 'People who liked this post',
      }),
    ).toBeInTheDocument()

    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('@johndoe')).toBeInTheDocument()

    expect(
      screen.getByRole('img', {
        name: "John Doe's profile",
      }),
    ).toHaveAttribute('src', testUser.photo)

    expect(mockedUseGetPostLikes).toHaveBeenCalledWith('post-1', true)
  })

  it('shows an empty message when no users liked the post', () => {
    mockedUseGetPostLikes.mockReturnValue({
      data: {
        pages: [
          {
            data: {
              likes: [],
            },
          },
        ],
      },
      isPending: false,
      isError: false,
      refetch: vi.fn(),
      fetchNextPage: vi.fn(),
      hasNextPage: false,
      isFetchingNextPage: false,
      isFetchNextPageError: false,
    } as unknown as ReturnType<typeof useGetPostLikes>)

    renderPostLikesDialog()

    expect(screen.getByText('No likes yet.')).toBeInTheDocument()
  })

  it('shows an error message and retries loading likes', () => {
    const refetchMock = vi.fn()

    mockedUseGetPostLikes.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      refetch: refetchMock,
      fetchNextPage: vi.fn(),
      hasNextPage: false,
      isFetchingNextPage: false,
      isFetchNextPageError: false,
    } as unknown as ReturnType<typeof useGetPostLikes>)

    renderPostLikesDialog()

    expect(
      screen.getByText('Failed to load likes. Please try again.'),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(refetchMock).toHaveBeenCalledTimes(1)
  })

  it('loads the next page when clicking Load more', () => {
    const fetchNextPageMock = vi.fn()

    mockedUseGetPostLikes.mockReturnValue({
      data: {
        pages: [
          {
            data: {
              likes: [testUser],
            },
          },
        ],
      },
      isPending: false,
      isError: false,
      refetch: vi.fn(),
      fetchNextPage: fetchNextPageMock,
      hasNextPage: true,
      isFetchingNextPage: false,
      isFetchNextPageError: false,
    } as unknown as ReturnType<typeof useGetPostLikes>)

    renderPostLikesDialog()

    fireEvent.click(screen.getByRole('button', { name: 'Load more' }))

    expect(fetchNextPageMock).toHaveBeenCalledTimes(1)
  })

  // Accessibility: closing the dialog must restore focus to its trigger.
  it('closes and restores focus when clicking Close', () => {
    mockedUseGetPostLikes.mockReturnValue({
      data: {
        pages: [
          {
            data: {
              likes: [],
            },
          },
        ],
      },
      isPending: false,
      isError: false,
      refetch: vi.fn(),
      fetchNextPage: vi.fn(),
      hasNextPage: false,
      isFetchingNextPage: false,
      isFetchNextPageError: false,
    } as unknown as ReturnType<typeof useGetPostLikes>)

    renderPostLikesDialog()

    const dialog = screen.getByRole('dialog', {
      name: 'People who liked this post',
    })

    fireEvent.click(screen.getByRole('button', { name: 'Close likes dialog' }))

    expect(dialog).not.toHaveAttribute('open')
    expect(onOpenChangeMock).toHaveBeenCalledWith(false)
    expect(focusMock).toHaveBeenCalledTimes(1)
  })
})
