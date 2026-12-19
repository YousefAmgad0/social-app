import { fireEvent, render, screen, within } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import ProfilePage from '@/features/profiles/pages/ProfilePage'
import { useMyProfile } from '@/features/profiles/hooks/useMyProfile'
import { useUserPosts } from '@/features/profiles/hooks/useUserPosts'
import type { MyProfileUser } from '@/features/profiles/types/profile.types'
import type { Post } from '@/features/posts/types/post.types'

vi.mock('@/features/profiles/hooks/useMyProfile', () => ({
  useMyProfile: vi.fn(),
}))

vi.mock('@/features/profiles/hooks/useUserPosts', () => ({
  useUserPosts: vi.fn(),
}))

const mockedUseMyProfile = vi.mocked(useMyProfile)
const mockedUseUserPosts = vi.mocked(useUserPosts)

const testUser: MyProfileUser = {
  _id: 'user-1',
  id: 'user-1',
  name: 'John Doe',
  username: 'johndoe',
  email: 'john@example.com',
  dateOfBirth: '2000-01-01',
  gender: 'male',
  photo: 'https://example.com/profile.jpg',
  cover: '',
  bookmarks: [],
  followers: [],
  following: [],
  createdAt: '2026-01-15T10:00:00.000Z',
  followersCount: 25,
  followingCount: 18,
  bookmarksCount: 5,
}

const testPost = {
  _id: 'post-1',
  id: 'post-1',
  body: 'My first profile post',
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

function renderProfilePage() {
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

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('ProfilePage', () => {
  it('renders the current user profile and posts', () => {
    mockedUseMyProfile.mockReturnValue({
      data: {
        success: true,
        message: 'Profile loaded successfully',
        data: {
          user: testUser,
        },
      },
      isPending: false,
      isError: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useMyProfile>)

    mockedUseUserPosts.mockReturnValue({
      data: {
        success: true,
        message: 'Posts loaded successfully',
        data: {
          posts: [testPost],
        },
        meta: {
          pagination: {
            currentPage: 1,
            numberOfPages: 1,
            limit: 40,
            total: 1,
            nextPage: null,
          },
        },
      },
      isPending: false,
      isError: false,
      isRefetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useUserPosts>)

    renderProfilePage()

    expect(
      screen.getByRole('heading', { name: 'My Profile' }),
    ).toBeInTheDocument()

    const profileHeader = screen.getByRole('region', {
      name: 'John Doe',
    })

    expect(
      within(profileHeader).getByRole('heading', {
        name: 'John Doe',
      }),
    ).toBeInTheDocument()

    expect(profileHeader).toHaveTextContent('@johndoe')
    expect(profileHeader).toHaveTextContent('25')
    expect(profileHeader).toHaveTextContent('18')

    expect(
      within(profileHeader).getByRole('img', {
        name: "John Doe's profile",
      }),
    ).toHaveAttribute('src', 'https://example.com/profile.jpg')

    expect(within(profileHeader).getByRole('time')).toHaveAttribute(
      'dateTime',
      testUser.createdAt,
    )

    expect(screen.getByText('My first profile post')).toBeInTheDocument()

    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute(
      'href',
      '/settings',
    )
  })

  it('renders loading skeletons while the profile is loading', () => {
    mockedUseMyProfile.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useMyProfile>)

    mockedUseUserPosts.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      isRefetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useUserPosts>)

    renderProfilePage()

    expect(
      screen.getByRole('region', { name: 'Loading my profile' }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('region', { name: 'Loading profile' }),
    ).toBeInTheDocument()
  })
  it('shows an error message and retries loading the profile', () => {
    const refetchProfile = vi.fn()

    mockedUseMyProfile.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      refetch: refetchProfile,
    } as unknown as ReturnType<typeof useMyProfile>)

    mockedUseUserPosts.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      isRefetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useUserPosts>)

    renderProfilePage()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong while loading your profile.',
    )

    const retryButton = screen.getByRole('button', {
      name: 'Try again',
    })

    fireEvent.click(retryButton)

    expect(refetchProfile).toHaveBeenCalledTimes(1)
  })
  it('shows an empty state when the user has no posts', () => {
    mockedUseMyProfile.mockReturnValue({
      data: {
        success: true,
        message: 'Profile loaded successfully',
        data: {
          user: testUser,
        },
      },
      isPending: false,
      isError: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useMyProfile>)

    mockedUseUserPosts.mockReturnValue({
      data: {
        success: true,
        message: 'Posts loaded successfully',
        data: {
          posts: [],
        },
        meta: {
          pagination: {
            currentPage: 1,
            numberOfPages: 1,
            limit: 40,
            total: 0,
            nextPage: null,
          },
        },
      },
      isPending: false,
      isError: false,
      isRefetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useUserPosts>)

    renderProfilePage()

    expect(
      screen.getByText("You haven't created any posts yet."),
    ).toBeInTheDocument()

    expect(screen.queryByText('My first profile post')).not.toBeInTheDocument()
  })
})
