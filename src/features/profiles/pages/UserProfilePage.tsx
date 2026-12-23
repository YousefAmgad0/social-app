import { isAxiosError } from 'axios'
import { Navigate, useParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'

import type { AuthUser } from '@/features/auth/types/auth.types'
import { authQueryKeys } from '@/features/auth/queryKeys'

import PostCardSkeleton from '@/features/posts/components/PostCardSkeleton'
import PostList from '@/features/posts/components/PostList'

import ProfileHeader from '@/features/profiles/components/ProfileHeader'
import ProfileHeaderSkeleton from '@/features/profiles/components/ProfileHeaderSkeleton'
import { useFollowUser } from '@/features/profiles/hooks/useFollowUser'
import { useUserProfile } from '@/features/profiles/hooks/useUserProfile'
import { useUserPosts } from '@/features/profiles/hooks/useUserPosts'
import useDocumentTitle from '@/shared/hooks/useDocumentTitle'

function UserProfilePage() {
  useDocumentTitle('User Profile')

  const { userId } = useParams()
  const queryClient = useQueryClient()

  const currentUser = queryClient.getQueryData<AuthUser>(
    authQueryKeys.session(),
  )

  const {
    data: profileData,
    isPending: isProfilePending,
    isError: isProfileError,
    error: profileError,
    refetch: refetchProfile,
  } = useUserProfile(userId ?? '')

  const user = profileData?.data.user
  const isFollowing = profileData?.data.isFollowing

  const followMutation = useFollowUser()

  const {
    data: postsData,
    isPending: isPostsPending,
    isError: isPostsError,
    isRefetching: isPostsRefetching,
    refetch: refetchPosts,
  } = useUserPosts(userId ?? '')

  if (userId && userId === currentUser?._id) {
    return <Navigate to="/profile" replace />
  }

  if (isProfilePending) {
    return (
      <section aria-label="Loading user profile" className="space-y-6">
        <h1 className="text-2xl font-bold">User Profile</h1>

        <ProfileHeaderSkeleton />

        <div className="space-y-4">
          <PostCardSkeleton />
          <PostCardSkeleton />
        </div>
      </section>
    )
  }

  const isUserNotFound =
    isAxiosError<{ message?: string }>(profileError) &&
    profileError.response?.data.message === 'user not found'

  if (!userId || isUserNotFound || (!user && !isProfileError)) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">User Not Found</h1>

        <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
          This user does not exist or may have been removed.
        </p>
      </section>
    )
  }

  if (isProfileError || !user) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">User Profile</h1>

        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/30"
        >
          <p className="font-medium text-red-700 dark:text-red-300">
            Something went wrong while loading this profile.
          </p>

          <button
            type="button"
            onClick={() => refetchProfile()}
            className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Try again
          </button>
        </div>
      </section>
    )
  }

  const posts = postsData?.data.posts ?? []

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">User Profile</h1>

      <ProfileHeader
        user={user}
        isFollowing={isFollowing}
        isFollowPending={followMutation.isPending}
        onFollowToggle={() => {
          if (!userId || followMutation.isPending) {
            return
          }

          followMutation.mutate(userId)
        }}
      />

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Posts</h2>

          <button
            type="button"
            onClick={() => refetchPosts()}
            disabled={isPostsRefetching}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {isPostsRefetching ? 'Refreshing...' : 'Refresh posts'}
          </button>
        </div>

        {isPostsPending ? (
          <div aria-label="Loading posts" className="space-y-4">
            <PostCardSkeleton />
            <PostCardSkeleton />
          </div>
        ) : isPostsError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/30"
          >
            <p className="font-medium text-red-700 dark:text-red-300">
              Something went wrong while loading posts.
            </p>

            <button
              type="button"
              onClick={() => refetchPosts()}
              className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Try again
            </button>
          </div>
        ) : posts.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            This user hasn't created any posts yet.
          </p>
        ) : (
          <PostList posts={posts} currentUserId={currentUser?._id} />
        )}
      </div>
    </section>
  )
}

export default UserProfilePage
