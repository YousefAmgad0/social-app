import { fireEvent, render, screen, within } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { AxiosError } from 'axios'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { AuthUser } from '@/features/auth/types/auth.types'
import { authQueryKeys } from '@/features/auth/queryKeys'

import type { Post } from '@/features/posts/types/post.types'

import { useFollowUser } from '@/features/profiles/hooks/useFollowUser'
import UserProfilePage from '@/features/profiles/pages/UserProfilePage'
import { useUserProfile } from '@/features/profiles/hooks/useUserProfile'
import { useUserPosts } from '@/features/profiles/hooks/useUserPosts'
import type {
  UserProfileResponse,
  UserProfileUser,
  UserPostsResponse,
} from '@/features/profiles/types/profile.types'

vi.mock('@/features/profiles/hooks/useUserProfile', () => ({
  useUserProfile: vi.fn(),
}))

vi.mock('@/features/profiles/hooks/useUserPosts', () => ({
  useUserPosts: vi.fn(),
}))

vi.mock('@/features/profiles/hooks/useFollowUser', () => ({
  useFollowUser: vi.fn(),
}))

const mockedUseUserProfile = vi.mocked(useUserProfile)
const mockedUseUserPosts = vi.mocked(useUserPosts)
const mockedUseFollowUser = vi.mocked(useFollowUser)

const mockedMutate = vi.fn()

const currentUser: AuthUser = {
  _id: 'current-user',
  name: 'Current User',
  username: 'currentuser',
  email: 'current@example.com',
  photo: '',
  cover: '',
}

const testUser: UserProfileUser = {
  _id: 'user-2',
  id: 'user-2',
  name: 'Jane Smith',
  username: 'janesmith',
  email: 'jane@example.com',
  dateOfBirth: '2001-05-10',
  gender: 'female',
  photo: 'https://example.com/jane.jpg',
  cover: '',
  followers: [],
  following: [],
  createdAt: '2026-01-15T10:00:00.000Z',
  followersCount: 120,
  followingCount: 85,
  bookmarksCount: 10,
}

const testPost = {
  _id: 'post-2',
  id: 'post-2',
  body: 'Jane first post',
  privacy: 'public',
  user: {
    _id: 'user-2',
    name: 'Jane Smith',
    username: 'janesmith',
    photo: 'https://example.com/jane.jpg',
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

function createProfileResponse(
  user: UserProfileUser = testUser,
  isFollowing = false,
): UserProfileResponse {
  return {
    success: true,
    message: 'Profile loaded successfully',
    data: {
      isFollowing,
      user,
    },
  }
}

function createPostsResponse(posts: Post[] = [testPost]): UserPostsResponse {
  return {
    success: true,
    message: 'Posts loaded successfully',
    data: {
      posts,
    },
    meta: {
      pagination: {
        currentPage: 1,
        numberOfPages: 1,
        limit: 40,
        total: posts.length,
        nextPage: undefined,
      },
    },
  }
}

function mockProfileSuccess(isFollowing = false) {
  mockedUseUserProfile.mockReturnValue({
    data: createProfileResponse(testUser, isFollowing),
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  } as unknown as ReturnType<typeof useUserProfile>)
}

function mockPostsSuccess(posts: Post[] = [testPost]) {
  mockedUseUserPosts.mockReturnValue({
    data: createPostsResponse(posts),
    isPending: false,
    isError: false,
    isRefetching: false,
    refetch: vi.fn(),
  } as unknown as ReturnType<typeof useUserPosts>)
}

function mockFollowMutation(isPending = false) {
  mockedUseFollowUser.mockReturnValue({
    mutate: mockedMutate,
    isPending,
  } as unknown as ReturnType<typeof useFollowUser>)
}

function renderUserProfilePage(
  userId = 'user-2',
  loggedInUserId = currentUser._id,
) {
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
    ...currentUser,
    _id: loggedInUserId,
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[`/users/${userId}`]}>
        <Routes>
          <Route path="/users/:userId" element={<UserProfilePage />} />
          <Route path="/profile" element={<h1>My Profile</h1>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('UserProfilePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockFollowMutation()
  })

  it('renders another user profile and their posts', () => {
    mockProfileSuccess()
    mockPostsSuccess()

    renderUserProfilePage()

    const profileHeader = screen.getByRole('region', {
      name: 'Jane Smith',
    })

    expect(
      within(profileHeader).getByRole('heading', {
        name: 'Jane Smith',
      }),
    ).toBeInTheDocument()

    expect(profileHeader).toHaveTextContent('@janesmith')
    expect(profileHeader).toHaveTextContent('120')
    expect(profileHeader).toHaveTextContent('85')

    expect(
      within(profileHeader).getByRole('img', {
        name: "Jane Smith's profile",
      }),
    ).toHaveAttribute('src', 'https://example.com/jane.jpg')

    expect(within(profileHeader).getByRole('time')).toHaveAttribute(
      'dateTime',
      testUser.createdAt,
    )

    expect(screen.getByRole('heading', { name: 'Posts' })).toBeInTheDocument()
    expect(screen.getByText('Jane first post')).toBeInTheDocument()
  })

  it('renders the Follow button when the user is not followed', () => {
    mockProfileSuccess(false)
    mockPostsSuccess()

    renderUserProfilePage()

    const followButton = screen.getByRole('button', {
      name: 'Follow Jane Smith',
    })

    expect(followButton).toHaveTextContent('Follow')
    expect(followButton).toHaveAttribute('aria-pressed', 'false')
  })

  it('renders the Following button when the user is already followed', () => {
    mockProfileSuccess(true)
    mockPostsSuccess()

    renderUserProfilePage()

    const followingButton = screen.getByRole('button', {
      name: 'Unfollow Jane Smith',
    })

    expect(followingButton).toHaveTextContent('Following')
    expect(followingButton).toHaveAttribute('aria-pressed', 'true')
  })

  it('calls the follow mutation with the target user ID', () => {
    mockProfileSuccess(false)
    mockPostsSuccess()

    renderUserProfilePage()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Follow Jane Smith',
      }),
    )

    expect(mockedMutate).toHaveBeenCalledWith('user-2')
  })

  it('disables the follow button while the mutation is pending', () => {
    mockProfileSuccess(false)
    mockPostsSuccess()
    mockFollowMutation(true)

    renderUserProfilePage()

    expect(
      screen.getByRole('button', {
        name: 'Follow Jane Smith',
      }),
    ).toBeDisabled()

    expect(screen.getByText('Please wait...')).toBeInTheDocument()
  })

  it('does not render a follow button when opening the current user profile', () => {
    mockProfileSuccess()
    mockPostsSuccess()

    renderUserProfilePage(currentUser._id, currentUser._id)

    expect(
      screen.getByRole('heading', { name: 'My Profile' }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: /follow/i }),
    ).not.toBeInTheDocument()
  })

  it('renders loading skeletons while the user profile is loading', () => {
    mockedUseUserProfile.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useUserProfile>)

    mockedUseUserPosts.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      isRefetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useUserPosts>)

    renderUserProfilePage()

    expect(
      screen.getByRole('region', { name: 'Loading user profile' }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('region', { name: 'Loading profile' }),
    ).toBeInTheDocument()
  })

  it('shows User Not Found when the API says the user does not exist', () => {
    const notFoundError = {
      isAxiosError: true,
      response: {
        data: {
          message: 'user not found',
        },
      },
    } as AxiosError<{ message?: string }>

    mockedUseUserProfile.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      error: notFoundError,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useUserProfile>)

    mockedUseUserPosts.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      isRefetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useUserPosts>)

    renderUserProfilePage()

    expect(
      screen.getByRole('heading', { name: 'User Not Found' }),
    ).toBeInTheDocument()

    expect(
      screen.getByText('This user does not exist or may have been removed.'),
    ).toBeInTheDocument()
  })

  it('shows an error message and retries loading the user profile', () => {
    const refetchProfile = vi.fn()

    mockedUseUserProfile.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      error: new Error('Network error'),
      refetch: refetchProfile,
    } as unknown as ReturnType<typeof useUserProfile>)

    mockedUseUserPosts.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      isRefetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useUserPosts>)

    renderUserProfilePage()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong while loading this profile.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(refetchProfile).toHaveBeenCalledTimes(1)
  })

  it('renders loading skeletons while the user posts are loading', () => {
    mockProfileSuccess()

    mockedUseUserPosts.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      isRefetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useUserPosts>)

    renderUserProfilePage()

    expect(screen.getByLabelText('Loading posts')).toBeInTheDocument()
  })

  it('shows an error message and retries loading user posts', () => {
    const refetchPosts = vi.fn()

    mockProfileSuccess()

    mockedUseUserPosts.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      isRefetching: false,
      refetch: refetchPosts,
    } as unknown as ReturnType<typeof useUserPosts>)

    renderUserProfilePage()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong while loading posts.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(refetchPosts).toHaveBeenCalledTimes(1)
  })

  it('shows an empty state when the user has no posts', () => {
    mockProfileSuccess()
    mockPostsSuccess([])

    renderUserProfilePage()

    expect(
      screen.getByText("This user hasn't created any posts yet."),
    ).toBeInTheDocument()

    expect(screen.queryByText('Jane first post')).not.toBeInTheDocument()
  })
})
