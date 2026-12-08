import axiosInstance from '@/shared/lib/axios'
import type {
  CreatePostInput,
  CreatePostResponse,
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

export async function createPost(
  input: CreatePostInput,
): Promise<CreatePostResponse> {
  const formData = new FormData()

  if (input.body?.trim()) {
    formData.append('body', input.body.trim())
  }

  if (input.image) {
    formData.append('image', input.image)
  }

  const { data } = await axiosInstance.post<CreatePostResponse>(
    '/posts',
    formData,
  )

  return data
}
