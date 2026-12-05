import type { GetPostsParams } from '@/features/posts/types/post.types'

export const postsQueryKeys = {
  all: ['posts'] as const,

  feed: (params: Omit<GetPostsParams, 'page'> = {}) =>
    [...postsQueryKeys.all, 'feed', params] as const,

  details: (postId: string) =>
    [...postsQueryKeys.all, 'details', postId] as const,
}
