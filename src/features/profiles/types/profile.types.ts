
import type { Post, PostsPagination } from '@/features/posts/types/post.types'

export interface ProfileFollower {
  _id: string
  name: string
  photo: string
  followersCount: number
  followingCount: number
  bookmarksCount: number
  id: string
}

export interface MyProfileUser {
  _id: string
  id: string
  name: string
  username: string
  email: string
  dateOfBirth: string
  gender: string
  photo: string
  cover: string
  bookmarks: string[]
  followers: string[]
  following: string[]
  createdAt: string
  followersCount: number
  followingCount: number
  bookmarksCount: number
}

export interface UserProfileUser {
  _id: string
  id: string
  name: string
  username: string
  email: string
  dateOfBirth: string
  gender: string
  photo: string
  cover: string
  followers: ProfileFollower[]
  following: ProfileFollower[]
  createdAt: string
  followersCount: number
  followingCount: number
  bookmarksCount: number
}

export interface MyProfileResponse {
  success: boolean
  message: string
  data: {
    user: MyProfileUser
  }
}

export interface UserProfileResponse {
  success: boolean
  message: string
  data: {
    isFollowing: boolean
    user: UserProfileUser
  }
}

export interface FollowUserResponse {
  success: boolean
  message: string
  data: {
    following: boolean
    followersCount: number
  }
}

export interface FollowSuggestion {
  _id: string
  name: string
  username: string
  photo: string
  mutualFollowersCount: number
  followersCount: number
}

export interface FollowSuggestionsPagination {
  currentPage: number
  limit: number
  total: number
  numberOfPages: number
  nextPage: number | null
}

export interface FollowSuggestionsResponse {
  success: boolean
  message: string
  data: {
    suggestions: FollowSuggestion[]
  }
  meta: {
    pagination: FollowSuggestionsPagination
  }
}

export interface UserPostsResponse {
  success: boolean
  message: string
  data: {
    posts: Post[]
  }
  meta: {
    pagination: PostsPagination
  }
}
