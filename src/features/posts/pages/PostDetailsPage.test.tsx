import type { ReactNode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { authQueryKeys } from '@/features/auth/queryKeys'
import PostDetailsPage from '@/features/posts/pages/PostDetailsPage'
import { useGetPost } from '@/features/posts/hooks/useGetPost'
import { useDeletePost } from '@/features/posts/hooks/useDeletePost'
import type { Post } from '@/features/posts/types/post.types'

vi.mock('@/features/posts/hooks/useGetPost', () => ({
  useGetPost: vi.fn(),
}))

vi.mock('@/features/posts/hooks/useDeletePost', () => ({
  useDeletePost: vi.fn(),
}))

const mockedUseGetPost = vi.mocked(useGetPost)
const mockedUseDeletePost = vi.mocked(useDeletePost)

const testPost = {
  _id: 'post-1',
  id: 'post-1',
  body: 'My first test post',
  privacy: 'public',
  user: {
    _id: 'user-1',
    name: 'John Doe',
    username: 'johndoe',
    photo: 'https://example.com/profile.jpg',
  },
  sharedPost: null,
  likes: [],
  createdAt: '2026-12-05T12:40:30.778Z',
  commentsCount: 2,
  topComment: null,
  sharesCount: 0,
  likesCount: 5,
  isShare: false,
  bookmarked: false,
} as Post

const refetchMock = vi.fn()

const mutateMock = vi.fn(
  (_postId: string, options?: { onSuccess?: () => void }) => {
    options?.onSuccess?.()
  },
)

function createMockResult(overrides = {}) {
  return {
    data: undefined,
    isPending: false,
    isError: false,
    error: null,
    refetch: refetchMock,
    ...overrides,
  }
}

function renderPostDetailsPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  })

  queryClient.setQueryData(authQueryKeys.session(), {
    _id: 'user-1',
  })

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/posts/post-1']}>
          <Routes>
            <Route path="/posts/:postId" element={children} />
            <Route path="/" element={<p>Home page</p>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    )
  }

  return render(<PostDetailsPage />, { wrapper: Wrapper })
}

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

describe('PostDetailsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mockedUseDeletePost.mockReturnValue({
      mutate: mutateMock,
      isPending: false,
    } as unknown as ReturnType<typeof useDeletePost>)
  })

  it('shows a skeleton while the post is loading and then renders the post', () => {
    mockedUseGetPost.mockReturnValue(
      createMockResult({
        isPending: true,
      }) as unknown as ReturnType<typeof useGetPost>,
    )

    const { rerender } = renderPostDetailsPage()

    expect(
      screen.getByRole('article', { name: 'Loading post' }),
    ).toBeInTheDocument()

    mockedUseGetPost.mockReturnValue(
      createMockResult({
        data: testPost,
      }) as unknown as ReturnType<typeof useGetPost>,
    )

    rerender(<PostDetailsPage />)

    expect(screen.getByText('My first test post')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('shows a not found message when the post returns 404', () => {
    const notFoundError = Object.assign(new Error('Not found'), {
      isAxiosError: true,
      response: {
        status: 404,
      },
    })

    mockedUseGetPost.mockReturnValue(
      createMockResult({
        isError: true,
        error: notFoundError,
      }) as unknown as ReturnType<typeof useGetPost>,
    )

    renderPostDetailsPage()

    expect(
      screen.getByRole('heading', { name: 'Post not found' }),
    ).toBeInTheDocument()

    expect(
      screen.getByText(/This post may have been deleted/),
    ).toBeInTheDocument()
  })

  it('shows an error message and retries when loading fails', () => {
    mockedUseGetPost.mockReturnValue(
      createMockResult({
        isError: true,
        error: new Error('Network error'),
      }) as unknown as ReturnType<typeof useGetPost>,
    )

    renderPostDetailsPage()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong while loading this post.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(refetchMock).toHaveBeenCalledTimes(1)
  })

  it('redirects to Home after successfully deleting the post', () => {
    mockedUseGetPost.mockReturnValue(
      createMockResult({
        data: testPost,
      }) as unknown as ReturnType<typeof useGetPost>,
    )

    renderPostDetailsPage()

    fireEvent.click(screen.getByRole('button', { name: 'post actions' }))

    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete post' }))

    expect(screen.getByRole('alertdialog')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Delete post' }))

    expect(mutateMock).toHaveBeenCalledWith(
      'post-1',
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      }),
    )

    expect(screen.getByText('Home page')).toBeInTheDocument()
  })
})
