
export const postsQueryKeys = {
  all: ['posts'] as const,

  feed: () => [...postsQueryKeys.all, 'feed'] as const,

  details: (postId: string) =>
    [...postsQueryKeys.all, 'details', postId] as const,
}
