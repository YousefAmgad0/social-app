import axiosInstance from '@/shared/lib/axios'
import type {
  BookmarkPostResponse,
  CreateCommentInput,
  CreateCommentResponse,
  CreatePostInput,
  CreatePostResponse,
  GetBookmarksResponse,
  GetPostCommentsResponse,
  GetPostLikesResponse,
  GetPostResponse,
  GetPostsParams,
  GetPostsResponse,
  LikeCommentResponse,
  LikePostResponse,
  SharePostInput,
  SharePostResponse,
  UpdatePostInput,
  UpdatePostResponse,
  UpdateCommentInput,
  UpdateCommentResponse,
  CreateReplyInput,
  CreateReplyResponse,
  GetCommentRepliesResponse,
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

export async function getPost(postId: string): Promise<GetPostResponse> {
  const { data } = await axiosInstance.get<GetPostResponse>(`/posts/${postId}`)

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

export async function updatePost(
  postId: string,
  input: UpdatePostInput,
): Promise<UpdatePostResponse> {
  const formData = new FormData()

  if (input.body !== undefined) {
    formData.append('body', input.body)
  }

  if (input.image) {
    formData.append('image', input.image)
  }

  const { data } = await axiosInstance.put<UpdatePostResponse>(
    `/posts/${postId}`,
    formData,
  )

  return data
}

export async function deletePost(postId: string): Promise<void> {
  await axiosInstance.delete(`/posts/${postId}`)
}

export async function likePost(postId: string): Promise<LikePostResponse> {
  const { data } = await axiosInstance.put<LikePostResponse>(
    `/posts/${postId}/like`,
  )

  return data
}

export async function getPostLikes(
  postId: string,
  page = 1,
  limit = 20,
): Promise<GetPostLikesResponse> {
  const { data } = await axiosInstance.get<GetPostLikesResponse>(
    `/posts/${postId}/likes`,
    {
      params: { page, limit },
    },
  )

  return data
}

export async function sharePost(
  postId: string,
  input: SharePostInput,
): Promise<SharePostResponse> {
  const { data } = await axiosInstance.post<SharePostResponse>(
    `/posts/${postId}/share`,
    input,
  )

  return data
}

export async function bookmarkPost(
  postId: string,
): Promise<BookmarkPostResponse> {
  const { data } = await axiosInstance.put<BookmarkPostResponse>(
    `/posts/${postId}/bookmark`,
  )

  return data
}

export async function getBookmarks(
  page = 1,
  limit = 20,
): Promise<GetBookmarksResponse> {
  const { data } = await axiosInstance.get<GetBookmarksResponse>(
    '/users/bookmarks',
    {
      params: { page, limit },
    },
  )

  return data
}

// Comments

export async function getPostComments(
  postId: string,
  page = 1,
  limit = 10,
): Promise<GetPostCommentsResponse> {
  const { data } = await axiosInstance.get<GetPostCommentsResponse>(
    `/posts/${postId}/comments`,
    {
      params: { page, limit },
    },
  )

  return data
}

export async function createComment(
  postId: string,
  input: CreateCommentInput,
): Promise<CreateCommentResponse> {
  const formData = new FormData()

  formData.append('content', input.content)

  if (input.image) {
    formData.append('image', input.image)
  }

  const { data } = await axiosInstance.post<CreateCommentResponse>(
    `/posts/${postId}/comments`,
    formData,
  )

  return data
}

export async function updateComment(
  postId: string,
  commentId: string,
  input: UpdateCommentInput,
): Promise<UpdateCommentResponse> {
  const formData = new FormData()

  formData.append('content', input.content)

  if (input.image) {
    formData.append('image', input.image)
  }

  const { data } = await axiosInstance.put<UpdateCommentResponse>(
    `/posts/${postId}/comments/${commentId}`,
    formData,
  )

  return data
}

export async function deleteComment(
  postId: string,
  commentId: string,
): Promise<void> {
  await axiosInstance.delete(`/posts/${postId}/comments/${commentId}`)
}

export async function likeComment(
  postId: string,
  commentId: string,
): Promise<LikeCommentResponse> {
  const { data } = await axiosInstance.put<LikeCommentResponse>(
    `/posts/${postId}/comments/${commentId}/like`,
  )

  return data
}

export async function getCommentReplies(
  postId: string,
  commentId: string,
  page = 1,
  limit = 10,
): Promise<GetCommentRepliesResponse> {
  const { data } = await axiosInstance.get<GetCommentRepliesResponse>(
    `/posts/${postId}/comments/${commentId}/replies`,
    {
      params: { page, limit },
    },
  )

  return data
}

export async function createReply(
  postId: string,
  commentId: string,
  input: CreateReplyInput,
): Promise<CreateReplyResponse> {
  const formData = new FormData()

  formData.append('content', input.content)

  if (input.image) {
    formData.append('image', input.image)
  }

  const { data } = await axiosInstance.post<CreateReplyResponse>(
    `/posts/${postId}/comments/${commentId}/replies`,
    formData,
  )

  return data
}