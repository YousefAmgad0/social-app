import type { GetPostsParams } from '@/features/posts/types/post.types'

export const postsQueryKeys = {
  all: ['posts'] as const,

  feed: (params: Omit<GetPostsParams, 'page'> = {}) =>
    [...postsQueryKeys.all, 'feed', params] as const,

  detail: (postId: string) =>
    [...postsQueryKeys.all, 'detail', postId] as const,

  likes: (postId: string) => [...postsQueryKeys.all, 'likes', postId] as const,

  comments: (postId: string) =>
    [...postsQueryKeys.all, 'comments', postId] as const,

  bookmarks: () => [...postsQueryKeys.all, 'bookmarks'] as const,
}
