import axiosInstance from '@/shared/lib/axios'
import type {
  GetPostsParams,
  GetPostsResponse,
} from '@/features/posts/types/post.types'

export async function getPosts(
  params: GetPostsParams = {},
): Promise<GetPostsResponse> {
  const { source = 'all', hasImage, ...queryParams } = params

  const endpoint = source === 'following' ? '/posts/feed' : '/posts'

  const requestParams =
    source === 'following'
      ? {
          ...queryParams,
          only: 'following',
          ...(hasImage !== undefined && { hasImage }),
        }
      : queryParams

  const { data } = await axiosInstance.get<GetPostsResponse>(endpoint, {
    params: requestParams,
  })

  return data
}
