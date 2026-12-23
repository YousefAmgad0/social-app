import type { ReactNode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import HomePage from '@/features/posts/pages/HomePage'
import { useGetPosts } from '@/features/posts/hooks/useGetPosts'

vi.mock('@/features/posts/hooks/useGetPosts', () => ({
  useGetPosts: vi.fn(),
}))

const mockedUseGetPosts = vi.mocked(useGetPosts)

const createMockResult = (overrides = {}) => ({
  data: {
    pages: [
      {
        data: {
          posts: [],
        },
      },
    ],
  },
  isPending: false,
  isError: false,
  isRefetching: false,
  refetch: vi.fn(),
  fetchNextPage: vi.fn(),
  hasNextPage: false,
  isFetchingNextPage: false,
  ...overrides,
})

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
}

const secondPost = {
  ...testPost,
  _id: 'post-2',
  id: 'post-2',
  body: 'React is a JavaScript library',
  user: {
    ...testPost.user,
    _id: 'user-2',
    name: 'Sarah Ahmed',
    username: 'sarahahmed',
  },
  createdAt: '2026-12-04T12:40:30.778Z',
  commentsCount: 5,
  likesCount: 10,
}

const thirdPost = {
  ...testPost,
  _id: 'post-3',
  id: 'post-3',
  body: 'Learning TypeScript',
  user: {
    ...testPost.user,
    _id: 'user-3',
    name: 'Ahmed Ali',
    username: 'ahmedali',
  },
  createdAt: '2026-12-03T12:40:30.778Z',
  commentsCount: 8,
  likesCount: 2,
}

function renderHomePage(initialEntry = '/', children?: ReactNode) {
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

  function Wrapper({ children: page }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[initialEntry]}>{page}</MemoryRouter>
      </QueryClientProvider>
    )
  }

  return render(
    <>
      <HomePage />
      {children}
    </>,
    { wrapper: Wrapper },
  )
}

function LocationDisplay() {
  const location = useLocation()

  return <output aria-label="Current URL">{location.search}</output>
}

describe('HomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('updates the browser document title', () => {
    document.title = 'Default Title'

    mockedUseGetPosts.mockReturnValue(
      createMockResult() as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage()

    expect(document.title).toBe('Home | Social App')
  })

  it('shows skeletons while posts are loading', () => {
    mockedUseGetPosts.mockReturnValue({
      ...createMockResult({
        data: undefined,
        isPending: true,
      }),
    } as unknown as ReturnType<typeof useGetPosts>)

    renderHomePage()

    expect(
      screen.getByRole('region', { name: 'Loading posts' }),
    ).toBeInTheDocument()

    expect(
      screen.getAllByRole('article', { name: 'Loading post' }),
    ).toHaveLength(3)
  })

  it('shows an error message and retry button when loading posts fails', () => {
    const refetchMock = vi.fn()

    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: undefined,
        isError: true,
        refetch: refetchMock,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong while loading posts.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(refetchMock).toHaveBeenCalledTimes(1)
  })

  it('shows an empty message when there are no posts', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult() as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage()

    expect(screen.getByText('No posts yet.')).toBeInTheDocument()
  })

  it('renders posts when posts are loaded successfully', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage()

    expect(screen.getByText('My first test post')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('5 Likes')).toBeInTheDocument()
    expect(screen.getByText('2 Comments')).toBeInTheDocument()
  })

  it('switches to the Following feed when its tab is clicked', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult() as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage()

    fireEvent.click(screen.getByRole('tab', { name: 'Following' }))

    expect(mockedUseGetPosts).toHaveBeenLastCalledWith({
      source: 'following',
    })
  })

  it('shows the Following empty message when there are no followed posts', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult() as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage()

    fireEvent.click(screen.getByRole('tab', { name: 'Following' }))

    expect(
      screen.getByText("You're not following anyone yet."),
    ).toBeInTheDocument()
  })

  it('enables the image filter only in the Following feed', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult() as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage()

    fireEvent.click(screen.getByRole('tab', { name: 'Following' }))

    fireEvent.click(screen.getByRole('checkbox', { name: 'Posts with images' }))

    expect(mockedUseGetPosts).toHaveBeenLastCalledWith({
      source: 'following',
      hasImage: true,
    })
  })

  it('keeps posts visible while refreshing', () => {
    const refetchMock = vi.fn()

    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
          ],
        },
        isRefetching: true,
        refetch: refetchMock,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage()

    expect(screen.getByText('My first test post')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Refreshing...' })).toBeDisabled()
  })

  it('fetches and appends the next page when Load More is clicked', () => {
    const fetchNextPageMock = vi.fn()

    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
          ],
        },
        hasNextPage: true,
        fetchNextPage: fetchNextPageMock,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    const { rerender } = renderHomePage()

    fireEvent.click(screen.getByRole('button', { name: 'Load More' }))

    expect(fetchNextPageMock).toHaveBeenCalledTimes(1)

    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
            {
              data: {
                posts: [secondPost],
              },
            },
          ],
        },
        hasNextPage: false,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    rerender(<HomePage />)

    expect(screen.getByText('My first test post')).toBeInTheDocument()
    expect(
      screen.getByText('React is a JavaScript library'),
    ).toBeInTheDocument()
  })

  it('filters posts by body without case sensitivity', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost, secondPost],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage('/?search=REACT')

    expect(
      screen.getByText('React is a JavaScript library'),
    ).toBeInTheDocument()
    expect(screen.queryByText('My first test post')).not.toBeInTheDocument()
  })

  it('filters posts by author name without case sensitivity', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost, secondPost],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage('/?search=sarah')

    expect(screen.getByText('Sarah Ahmed')).toBeInTheDocument()
    expect(screen.queryByText('John Doe')).not.toBeInTheDocument()
  })

  it('shows a message and Clear Search button when there are no matches', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage('/?search=missing')

    expect(screen.getByText('No results for "missing".')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Clear Search' }),
    ).toBeInTheDocument()
  })

  it('clears the search parameter and restores all posts', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost, secondPost],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage('/?search=missing&sort=oldest', <LocationDisplay />)

    expect(screen.getByText('No results for "missing".')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear Search' }))

    expect(screen.getByText('My first test post')).toBeInTheDocument()
    expect(
      screen.getByText('React is a JavaScript library'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Current URL')).toHaveTextContent(
      '?sort=oldest',
    )
  })

  it('sorts posts by oldest date first', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost, secondPost, thirdPost],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    const { container } = renderHomePage('/?sort=oldest')

    const content = container.textContent ?? ''

    expect(content.indexOf('Learning TypeScript')).toBeLessThan(
      content.indexOf('React is a JavaScript library'),
    )

    expect(content.indexOf('React is a JavaScript library')).toBeLessThan(
      content.indexOf('My first test post'),
    )
  })

  it('sorts posts by most liked first', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost, secondPost, thirdPost],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    const { container } = renderHomePage()

    fireEvent.change(screen.getByRole('combobox', { name: 'Sort by' }), {
      target: { value: 'most-liked' },
    })

    const content = container.textContent ?? ''

    expect(content.indexOf('React is a JavaScript library')).toBeLessThan(
      content.indexOf('My first test post'),
    )

    expect(content.indexOf('My first test post')).toBeLessThan(
      content.indexOf('Learning TypeScript'),
    )
  })

  it('shows a notice when search has more unloaded pages', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
          ],
        },
        hasNextPage: true,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage('/?search=first')

    expect(
      screen.getByText(/Search only includes loaded posts/),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Load More' }),
    ).toBeInTheDocument()
  })

  it('shows the loaded-posts notice even when search has no matches', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost],
              },
            },
          ],
        },
        hasNextPage: true,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage('/?search=missing')

    expect(screen.getByText('No results for "missing".')).toBeInTheDocument()

    expect(
      screen.getByText(/Search only includes loaded posts/),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Load More' }),
    ).toBeInTheDocument()
  })

  it('sorts posts by newest date first', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [thirdPost, testPost, secondPost],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    const { container } = renderHomePage('/?sort=newest')

    const content = container.textContent ?? ''

    expect(content.indexOf('My first test post')).toBeLessThan(
      content.indexOf('React is a JavaScript library'),
    )

    expect(content.indexOf('React is a JavaScript library')).toBeLessThan(
      content.indexOf('Learning TypeScript'),
    )
  })

  it('sorts posts by most commented first', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost, secondPost, thirdPost],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    const { container } = renderHomePage('/?sort=most-commented')

    const content = container.textContent ?? ''

    expect(content.indexOf('Learning TypeScript')).toBeLessThan(
      content.indexOf('React is a JavaScript library'),
    )

    expect(content.indexOf('React is a JavaScript library')).toBeLessThan(
      content.indexOf('My first test post'),
    )
  })

  it('updates the sort URL parameter while preserving the search parameter', () => {
    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost, secondPost],
              },
            },
          ],
        },
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage('/?search=react', <LocationDisplay />)

    fireEvent.change(screen.getByRole('combobox', { name: 'Sort by' }), {
      target: { value: 'oldest' },
    })

    expect(screen.getByLabelText('Current URL')).toHaveTextContent(
      'search=react',
    )
    expect(screen.getByLabelText('Current URL')).toHaveTextContent(
      'sort=oldest',
    )
  })

  it('keeps search active in the Following feed and allows loading more posts', () => {
    const fetchNextPageMock = vi.fn()

    mockedUseGetPosts.mockReturnValue(
      createMockResult({
        data: {
          pages: [
            {
              data: {
                posts: [testPost, secondPost],
              },
            },
          ],
        },
        hasNextPage: true,
        fetchNextPage: fetchNextPageMock,
      }) as unknown as ReturnType<typeof useGetPosts>,
    )

    renderHomePage('/?search=react')

    fireEvent.click(screen.getByRole('tab', { name: 'Following' }))

    expect(mockedUseGetPosts).toHaveBeenLastCalledWith({
      source: 'following',
    })

    expect(
      screen.getByText('React is a JavaScript library'),
    ).toBeInTheDocument()
    expect(screen.queryByText('My first test post')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Load More' }))

    expect(fetchNextPageMock).toHaveBeenCalledTimes(1)
  })
})
