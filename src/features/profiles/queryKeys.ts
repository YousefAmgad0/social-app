export const profileQueryKeys = {
  all: ['profiles'] as const,

  myProfile: () => [...profileQueryKeys.all, 'me'] as const,

  allUserProfiles: () => [...profileQueryKeys.all, 'user'] as const,

  userProfile: (userId: string) =>
    [...profileQueryKeys.all, 'user', userId] as const,

  allUserPosts: () => [...profileQueryKeys.all, 'posts'] as const,

  userPosts: (userId: string) =>
    [...profileQueryKeys.all, 'posts', userId] as const,
}
