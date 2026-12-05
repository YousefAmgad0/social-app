import axiosInstance from '@/shared/lib/axios'
import type { GetPostsResponse } from '@/features/posts/types/post.types'

export async function getPosts(): Promise<GetPostsResponse> {
  const { data } = await axiosInstance.get<GetPostsResponse>('/posts')

  return data
}
