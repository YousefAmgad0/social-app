import axiosInstance from '@/shared/lib/axios'
import type {
  FollowUserResponse,
  UserProfileResponse,
  UserPostsResponse,
} from '@/features/profiles/types/profile.types'

export async function getUserProfile(
  userId: string,
): Promise<UserProfileResponse> {
  const { data } = await axiosInstance.get<UserProfileResponse>(
    `/users/${userId}/profile`,
  )

  return data
}

export async function getUserPosts(userId: string): Promise<UserPostsResponse> {
  const { data } = await axiosInstance.get<UserPostsResponse>(
    `/users/${userId}/posts`,
  )

  return data
}

export async function followUser(userId: string): Promise<FollowUserResponse> {
  const { data } = await axiosInstance.put<FollowUserResponse>(
    `/users/${userId}/follow`,
  )

  return data
}
